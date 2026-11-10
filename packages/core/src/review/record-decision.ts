// Records the owner's decision on a draft: saves the draft as a content item
// (or updates the one already saved for the same source), writes the review,
// and logs the activity, all in one transaction. It sets status to "approved"
// or "rejected" only. It never writes "published": that stays in
// publishApprovedItem (publish/invariant.ts).
import { and, eq } from "drizzle-orm";
import type { Db } from "../db/client";
import { activity, contentItem, review, type ContentStatus } from "../db/schema";
import { ensureAppUser } from "../auth/app-user";
import { checkDraftDepth } from "../draft-guard";
import { getWorkspaceBySlug } from "../read/dashboard";

export const PERSPECTIVE_HEADING = "Our perspective";

export type DraftToDecide = {
  topic: string;
  headline: string;
  summary: string;
  paragraphs: string[];
  perspective: string; // the owner's own note; becomes the "Our perspective" section
  source: { name: string; url: string; date: string };
};

export type DecisionInput = {
  workspaceSlug: string;
  owner: { authUserId: string; email: string };
  decision: "approved" | "rejected";
  draft: DraftToDecide;
  take?: string;
  reason?: string;
};

export type DecisionResult =
  | { ok: true; contentItemId: string; status: ContentStatus }
  | { ok: false; problems: string[] };

export async function recordReviewDecision(db: Db, input: DecisionInput): Promise<DecisionResult> {
  const { draft, decision } = input;

  const body = buildBody(draft);
  const targetKeywords = [draft.topic.trim()].filter(Boolean);

  // Approving needs the same depth the review screen shows: a keyword, the
  // perspective section filled in, and a source link. Rejecting does not.
  if (decision === "approved") {
    const depth = checkDraftDepth({ targetKeywords, body, sourceUrl: draft.source.url }, PERSPECTIVE_HEADING);
    if (!depth.ok) return { ok: false, problems: depth.problems };
  }

  const ws = await getWorkspaceBySlug(db, input.workspaceSlug);
  if (!ws) return { ok: false, problems: ["This workspace is not set up yet."] };

  return db.transaction(async (tx) => {
    const reviewer = await ensureAppUser(tx as unknown as Db, input.owner);

    const [existing] = await tx
      .select()
      .from(contentItem)
      .where(and(eq(contentItem.workspaceId, ws.id), eq(contentItem.sourceUrl, draft.source.url)))
      .limit(1);
    if (existing?.status === "published") {
      return { ok: false as const, problems: ["This article is already published."] };
    }

    const status: ContentStatus = decision === "approved" ? "approved" : "rejected";
    const fields = {
      title: draft.headline.trim(),
      description: draft.summary.trim(),
      body,
      targetKeywords,
      sourceUrl: draft.source.url,
      frontmatter: { sourceName: draft.source.name, sourceDate: draft.source.date },
      status,
      updatedAt: new Date(),
    };

    let contentItemId: string;
    if (existing) {
      await tx.update(contentItem).set(fields).where(eq(contentItem.id, existing.id));
      contentItemId = existing.id;
    } else {
      const [created] = await tx
        .insert(contentItem)
        .values({ ...fields, workspaceId: ws.id, stream: "news", slug: makeSlug(draft.headline, draft.source.url) })
        .returning({ id: contentItem.id });
      contentItemId = created.id;
    }

    await tx.insert(review).values({
      contentItemId,
      reviewerId: reviewer.id,
      decision,
      reason: input.reason?.trim() || null,
      take: input.take?.trim() || null,
    });
    await tx.insert(activity).values({
      workspaceId: ws.id,
      actorId: reviewer.id,
      kind: decision === "approved" ? "draft_approved" : "draft_rejected",
      detail: { contentItemId, title: fields.title },
    });

    return { ok: true as const, contentItemId, status };
  });
}

export function buildBody(draft: Pick<DraftToDecide, "paragraphs" | "perspective">): string {
  const parts = draft.paragraphs.map((p) => p.trim()).filter(Boolean);
  const perspective = draft.perspective.trim();
  if (perspective) parts.push(`## ${PERSPECTIVE_HEADING}`, perspective);
  return parts.join("\n\n");
}

// Readable slug plus a short hash of the source link, so two articles with the
// same headline do not collide on the (workspace, stream, slug) rule.
export function makeSlug(headline: string, sourceUrl: string): string {
  const words = headline
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
  let h = 5381;
  for (const ch of sourceUrl) h = ((h * 33) ^ ch.charCodeAt(0)) >>> 0;
  return `${words || "article"}-${h.toString(36)}`;
}
