// Drafts waiting in the Inbox, and decisions on them. Neither function ever
// sets status "published": that stays in publishApprovedItem
// (publish/invariant.ts).
import { and, eq } from "drizzle-orm";
import type { Db } from "../db/client";
import { activity, contentItem, review, type ContentStatus } from "../db/schema";
import { ensureAppUser } from "../auth/app-user";
import { checkDraftDepth } from "../draft-guard";
import { getWorkspaceBySlug } from "../read/dashboard";
import { PERSPECTIVE_HEADING, buildBody, makeSlug } from "./record-decision";

export type DraftToSave = {
  topic: string;
  headline: string;
  summary: string;
  paragraphs: string[];
  source: { name: string; url: string; date: string };
  // Optional first draft of the perspective, written by a model for the reviewer to edit.
  perspective?: { text: string; draftedBy: string };
  // Set by the automatic news run: how relevant the model scored the story.
  relevance?: { score: number; reason: string };
  origin?: "automatic" | "research";
  // Related government datasets (Open Government portal), shown on the article.
  relatedData?: { title: string; publisher: string; url: string }[];
  // Header photo (Unsplash), with what its credit line needs.
  heroImage?: HeroImage;
};

export type HeroImage = {
  id: string;
  url: string;
  thumb: string;
  alt: string;
  author: string;
  authorUrl: string;
  photoUrl: string;
  downloadLocation: string;
};

export type SavedDraft = { sourceUrl: string; contentItemId: string; status: ContentStatus; created: boolean };

export type SaveDraftsResult = { ok: true; items: SavedDraft[] } | { ok: false; problems: string[] };

// Puts each draft in the Inbox as "in review", so it is not lost if the page
// is closed. A source that is already saved is left exactly as it is, so a
// second search never overwrites edits or a decision. The body ends with an
// empty "Our perspective" heading for the reviewer to fill in.
export async function saveDraftsForReview(
  db: Db,
  input: { workspaceSlug: string; drafts: DraftToSave[] },
): Promise<SaveDraftsResult> {
  const ws = await getWorkspaceBySlug(db, input.workspaceSlug);
  if (!ws) return { ok: false, problems: ["This workspace is not set up yet."] };

  const items = await db.transaction(async (tx) => {
    const out: SavedDraft[] = [];
    for (const draft of input.drafts) {
      const [existing] = await tx
        .select({ id: contentItem.id, status: contentItem.status })
        .from(contentItem)
        .where(and(eq(contentItem.workspaceId, ws.id), eq(contentItem.sourceUrl, draft.source.url)))
        .limit(1);
      if (existing) {
        out.push({ sourceUrl: draft.source.url, contentItemId: existing.id, status: existing.status, created: false });
        continue;
      }

      const body = `${buildBody({ paragraphs: draft.paragraphs, perspective: "" })}\n\n## ${PERSPECTIVE_HEADING}\n\n${draft.perspective?.text ?? ""}`;
      const [created] = await tx
        .insert(contentItem)
        .values({
          workspaceId: ws.id,
          stream: "news",
          slug: makeSlug(draft.headline, draft.source.url),
          title: draft.headline.trim(),
          description: draft.summary.trim(),
          body,
          targetKeywords: [draft.topic.trim()].filter(Boolean),
          sourceUrl: draft.source.url,
          frontmatter: {
            sourceName: draft.source.name,
            sourceDate: draft.source.date,
            ...(draft.perspective ? { perspectiveDraftedBy: draft.perspective.draftedBy } : {}),
            ...(draft.relevance ? { relevanceScore: draft.relevance.score, relevanceReason: draft.relevance.reason } : {}),
            ...(draft.origin ? { origin: draft.origin } : {}),
            ...(draft.relatedData && draft.relatedData.length > 0 ? { relatedData: draft.relatedData } : {}),
            ...(draft.heroImage ? { heroImage: draft.heroImage } : {}),
          },
          status: "in_review",
        })
        .returning({ id: contentItem.id });
      await tx.insert(activity).values({
        workspaceId: ws.id,
        actorId: null,
        kind: "draft_created",
        detail: { contentItemId: created.id, title: draft.headline.trim() },
      });
      out.push({ sourceUrl: draft.source.url, contentItemId: created.id, status: "in_review", created: true });
    }
    return out;
  });

  return { ok: true, items };
}

export type DecideOnItemInput = {
  contentItemId: string;
  owner: { authUserId: string; email: string };
  action: "approve" | "reject" | "save";
  title: string;
  body: string;
  take?: string;
  reason?: string;
};

export type DecideOnItemResult = { ok: true; status: ContentStatus } | { ok: false; problems: string[] };

const MAX_TITLE = 200;
const MAX_BODY = 20_000;

// Records the owner's decision on a draft that is already saved, using the
// edited title and body from the review screen. "save" keeps the edits and
// leaves the draft waiting. "approve" runs the same depth check as before.
export async function decideOnItem(db: Db, input: DecideOnItemInput): Promise<DecideOnItemResult> {
  const title = input.title.trim();
  const body = input.body.replace(/\r\n/g, "\n").trim();
  if (!title) return { ok: false, problems: ["The draft needs a title."] };
  if (title.length > MAX_TITLE) return { ok: false, problems: [`Keep the title under ${MAX_TITLE} characters.`] };
  if (!body) return { ok: false, problems: ["The draft needs some text."] };
  if (body.length > MAX_BODY) return { ok: false, problems: ["The draft is too long."] };

  const [item] = await db.select().from(contentItem).where(eq(contentItem.id, input.contentItemId)).limit(1);
  if (!item) return { ok: false, problems: ["This draft is not available. It may have been removed."] };
  if (item.status !== "in_review" && item.status !== "draft") {
    return { ok: false, problems: ["This draft has already been decided."] };
  }

  if (input.action === "approve") {
    const depth = checkDraftDepth({ targetKeywords: item.targetKeywords, body, sourceUrl: item.sourceUrl }, PERSPECTIVE_HEADING);
    if (!depth.ok) return { ok: false, problems: depth.problems };
  }

  return db.transaction(async (tx) => {
    const status: ContentStatus = input.action === "approve" ? "approved" : input.action === "reject" ? "rejected" : item.status;
    await tx.update(contentItem).set({ title, body, status, updatedAt: new Date() }).where(eq(contentItem.id, item.id));
    if (input.action === "save") return { ok: true as const, status };

    const reviewer = await ensureAppUser(tx as unknown as Db, input.owner);
    await tx.insert(review).values({
      contentItemId: item.id,
      reviewerId: reviewer.id,
      decision: input.action === "approve" ? "approved" : "rejected",
      reason: input.reason?.trim() || null,
      take: input.take?.trim() || null,
    });
    await tx.insert(activity).values({
      workspaceId: item.workspaceId,
      actorId: reviewer.id,
      kind: input.action === "approve" ? "draft_approved" : "draft_rejected",
      detail: { contentItemId: item.id, title },
    });
    return { ok: true as const, status };
  });
}

// Sets or removes the header photo. Only the photo changes; a published
// article keeps the photo it was published with.
export async function setHeroImage(
  db: Db,
  contentItemId: string,
  image: HeroImage | null,
): Promise<{ ok: boolean; problem?: string }> {
  const [item] = await db.select().from(contentItem).where(eq(contentItem.id, contentItemId)).limit(1);
  if (!item) return { ok: false, problem: "This draft is not available." };
  if (item.status === "published") return { ok: false, problem: "A published article's photo cannot be changed." };
  const frontmatter = { ...(item.frontmatter ?? {}) } as Record<string, unknown>;
  if (image) frontmatter.heroImage = image;
  else delete frontmatter.heroImage;
  await db.update(contentItem).set({ frontmatter, updatedAt: new Date() }).where(eq(contentItem.id, contentItemId));
  return { ok: true };
}
