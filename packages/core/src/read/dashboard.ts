// Read functions for the private dashboard. These are not public. The hub must
// never import them. They include drafts, opportunities and reviews.
import { and, desc, eq } from "drizzle-orm";
import type { Db } from "../db/client";
import { contentItem, keyword, keywordCategory, opportunity, socialVariant, workspace } from "../db/schema";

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

// Approved articles that have not been published yet, most recently approved first.
export async function listApprovedForPublish(db: Db, workspaceId: string) {
  return db
    .select({
      id: contentItem.id,
      title: contentItem.title,
      description: contentItem.description,
      targetKeywords: contentItem.targetKeywords,
      sourceUrl: contentItem.sourceUrl,
      updatedAt: contentItem.updatedAt,
    })
    .from(contentItem)
    .where(and(eq(contentItem.workspaceId, workspaceId), eq(contentItem.status, "approved")))
    .orderBy(desc(contentItem.updatedAt));
}

// Ideas that scored below the threshold. Kept visible, never deleted.
export async function listLowerRankedIdeas(db: Db, workspaceId: string) {
  return db
    .select({ id: opportunity.id, title: opportunity.title, scoreReasoning: opportunity.scoreReasoning })
    .from(opportunity)
    .where(and(eq(opportunity.workspaceId, workspaceId), eq(opportunity.status, "lower_ranked")))
    .orderBy(desc(opportunity.score));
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
