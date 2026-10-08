// Read functions for the private dashboard. These are not public. The hub must
// never import them. They include drafts, opportunities and reviews.
import { and, count, desc, eq, ne, or } from "drizzle-orm";
import type { Db } from "../db/client";
import { activity, contentItem, keyword, keywordCategory, opportunity, review, socialVariant, workspace } from "../db/schema";

export async function getWorkspaceBySlug(db: Db, slug: string) {
  const [row] = await db.select().from(workspace).where(eq(workspace.slug, slug)).limit(1);
  return row ?? null;
}

// Drafts waiting for the owner's decision, newest first.
export async function listDraftsForReview(db: Db, workspaceId: string) {
  return db
    .select({
      id: contentItem.id,
      title: contentItem.title,
      description: contentItem.description,
      targetKeywords: contentItem.targetKeywords,
      sourceUrl: contentItem.sourceUrl,
      scoreReasoning: opportunity.scoreReasoning,
    })
    .from(contentItem)
    .leftJoin(opportunity, eq(opportunity.id, contentItem.opportunityId))
    .where(and(eq(contentItem.workspaceId, workspaceId), eq(contentItem.status, "in_review")))
    .orderBy(desc(contentItem.createdAt));
}

// Ideas that scored below the threshold. Kept visible, never deleted.
export async function listLowerRankedIdeas(db: Db, workspaceId: string) {
  return db
    .select({
      id: opportunity.id,
      title: opportunity.title,
      scoreReasoning: opportunity.scoreReasoning,
      matchedKeywords: opportunity.matchedKeywords,
    })
    .from(opportunity)
    .where(and(eq(opportunity.workspaceId, workspaceId), eq(opportunity.status, "lower_ranked")))
    .orderBy(desc(opportunity.score));
}

// The flat keyword list for the workspace, for display only (no editing here).
export async function listKeywords(db: Db, workspaceId: string) {
  return db
    .select({ id: keyword.id, term: keyword.keyword })
    .from(keyword)
    .where(eq(keyword.workspaceId, workspaceId))
    .orderBy(keyword.keyword);
}

// The pipeline strip's four counts.
export async function getPipelineCounts(db: Db, workspaceId: string) {
  const [[signalsMatched], [drafted], [inReview], [published]] = await Promise.all([
    db
      .select({ n: count() })
      .from(opportunity)
      .where(and(eq(opportunity.workspaceId, workspaceId), ne(opportunity.status, "dismissed"))),
    db.select({ n: count() }).from(contentItem).where(eq(contentItem.workspaceId, workspaceId)),
    db
      .select({ n: count() })
      .from(contentItem)
      .where(and(eq(contentItem.workspaceId, workspaceId), eq(contentItem.status, "in_review"))),
    db
      .select({ n: count() })
      .from(contentItem)
      .where(and(eq(contentItem.workspaceId, workspaceId), eq(contentItem.status, "published"))),
  ]);
  return {
    signalsMatched: signalsMatched.n,
    drafted: drafted.n,
    inReview: inReview.n,
    published: published.n,
  };
}

// How many recorded reviews were approved vs. rejected, for the approval-rate scorecard.
export async function getApprovalStats(db: Db, workspaceId: string) {
  const rows = await db
    .select({ decision: review.decision })
    .from(review)
    .innerJoin(contentItem, eq(contentItem.id, review.contentItemId))
    .where(and(eq(contentItem.workspaceId, workspaceId), or(eq(review.decision, "approved"), eq(review.decision, "rejected"))));
  const approved = rows.filter((r) => r.decision === "approved").length;
  return { approved, decided: rows.length };
}

// Most recent activity entries, newest first.
export async function getRecentActivity(db: Db, workspaceId: string, limit = 6) {
  return db
    .select()
    .from(activity)
    .where(eq(activity.workspaceId, workspaceId))
    .orderBy(desc(activity.createdAt))
    .limit(limit);
}

export async function getDraftForReview(db: Db, id: string) {
  const [item] = await db.select().from(contentItem).where(eq(contentItem.id, id)).limit(1);
  if (!item) return null;
  const variants = await db.select().from(socialVariant).where(eq(socialVariant.contentItemId, id));
  return { item, variants };
}

// Keyword categories with how many published articles target each keyword.
export async function listCategoryCoverage(db: Db, workspaceId: string) {
  const categories = await db
    .select()
    .from(keywordCategory)
    .where(eq(keywordCategory.workspaceId, workspaceId))
    .orderBy(keywordCategory.sortOrder);
  const terms = await db.select().from(keyword).where(eq(keyword.workspaceId, workspaceId));
  const published = await db
    .select({ targetKeywords: contentItem.targetKeywords })
    .from(contentItem)
    .where(and(eq(contentItem.workspaceId, workspaceId), eq(contentItem.status, "published")));

  const publishedTerms = published.flatMap((p) => p.targetKeywords.map((t) => t.toLowerCase()));
  return categories.map((cat) => {
    const catTerms = terms.filter((t) => t.categoryId === cat.id);
    const covered = catTerms.filter((t) => publishedTerms.includes(t.keyword.toLowerCase()));
    return {
      id: cat.id,
      label: cat.label,
      intent: cat.intent,
      keywordCount: catTerms.length,
      coveredCount: covered.length,
    };
  });
}
