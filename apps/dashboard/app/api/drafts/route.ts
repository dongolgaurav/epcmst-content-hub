// GET /api/drafts: the drafts waiting for review, newest first, with their
// relevance score and whether the morning run found them. Signed-in people only.
import { NextResponse } from "next/server";
import { getWorkspaceBySlug, listDraftsForReview } from "@content-hub/core";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

export async function GET() {
  if (!(await getCurrentUser())) return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  try {
    const db = getDb();
    const ws = await getWorkspaceBySlug(db, process.env.WORKSPACE_SLUG ?? "example");
    if (!ws) return NextResponse.json({ error: "This workspace is not set up yet." }, { status: 404 });
    const drafts = await listDraftsForReview(db, ws.id);
    return NextResponse.json({
      drafts: drafts.map((d) => {
        const fm = (d.frontmatter ?? {}) as Record<string, unknown>;
        return {
          id: d.id,
          title: d.title,
          description: d.description,
          targetKeywords: d.targetKeywords,
          sourceUrl: d.sourceUrl,
          createdAt: d.createdAt,
          foundAutomatically: fm.origin === "automatic",
          relevanceScore: typeof fm.relevanceScore === "number" ? fm.relevanceScore : null,
        };
      }),
    });
  } catch {
    return NextResponse.json({ error: "Drafts could not be loaded." }, { status: 500 });
  }
}
