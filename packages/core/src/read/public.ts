// THE PUBLIC READ BOUNDARY.
// The public hub may read content only through these functions. Each one
// filters status = "published". Drafts, rejected items, signals, opportunities
// and reviews must never be reachable from the public hub.
import { and, desc, eq } from "drizzle-orm";
import type { Db } from "../db/client";
import { contentItem, workspace } from "../db/schema";

const publicColumns = {
  slug: contentItem.slug,
  stream: contentItem.stream,
  title: contentItem.title,
  description: contentItem.description,
  body: contentItem.body,
  frontmatter: contentItem.frontmatter,
  targetKeywords: contentItem.targetKeywords,
  sourceUrl: contentItem.sourceUrl,
  publishedAt: contentItem.publishedAt,
};

export type PublicArticle = {
  slug: string;
  stream: string;
  title: string;
  description: string;
  body: string;
  frontmatter: Record<string, unknown>;
  targetKeywords: string[];
  sourceUrl: string | null;
  publishedAt: Date | null;
};

export async function getPublishedArticles(
  db: Db,
  input: { workspaceSlug: string; stream?: string },
): Promise<PublicArticle[]> {
  return db
    .select(publicColumns)
    .from(contentItem)
    .innerJoin(workspace, eq(workspace.id, contentItem.workspaceId))
    .where(
      and(
        eq(workspace.slug, input.workspaceSlug),
        eq(contentItem.stream, (input.stream ?? "news") as "news"),
        eq(contentItem.status, "published"),
      ),
    )
    .orderBy(desc(contentItem.publishedAt));
}

export async function getPublishedArticle(
  db: Db,
  input: { workspaceSlug: string; stream?: string; slug: string },
): Promise<PublicArticle | null> {
  const [row] = await db
    .select(publicColumns)
    .from(contentItem)
    .innerJoin(workspace, eq(workspace.id, contentItem.workspaceId))
    .where(
      and(
        eq(workspace.slug, input.workspaceSlug),
        eq(contentItem.stream, (input.stream ?? "news") as "news"),
        eq(contentItem.slug, input.slug),
        eq(contentItem.status, "published"),
      ),
    )
    .limit(1);
  return row ?? null;
}
