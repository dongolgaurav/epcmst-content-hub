// GET /api/drafts/<id>: one draft with everything the Review page shows.
// Signed-in people only.
import { NextResponse } from "next/server";
import { getDraftForReview } from "@content-hub/core";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getCurrentUser())) return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  const { id } = await params;
  if (!UUID.test(id)) return NextResponse.json({ error: "That draft address is not valid." }, { status: 400 });
  try {
    const found = await getDraftForReview(getDb(), id);
    if (!found) return NextResponse.json({ error: "This draft is not available." }, { status: 404 });
    const { item, variants } = found;
    return NextResponse.json({
      id: item.id,
      status: item.status,
      title: item.title,
      description: item.description,
      body: item.body,
      targetKeywords: item.targetKeywords,
      sourceUrl: item.sourceUrl,
      frontmatter: item.frontmatter,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
      socialPosts: variants.map((v) => ({ channel: v.channel, body: v.body })),
    });
  } catch {
    return NextResponse.json({ error: "This draft could not be loaded." }, { status: 500 });
  }
}
