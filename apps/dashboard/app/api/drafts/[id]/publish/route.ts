// POST /api/drafts/<id>/publish: puts an approved article on the public site.
// Signed-in people only. The rule itself is in publishApprovedItem, the only
// code that can mark an article published: it refuses anything not approved.
import { NextResponse } from "next/server";
import { publishApprovedItem, PublishBlockedError } from "@content-hub/core";
import { selectPublishAdapter } from "@content-hub/publisher";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getCurrentUser())) return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  const { id } = await params;
  if (!UUID.test(id)) return NextResponse.json({ error: "That draft address is not valid." }, { status: 400 });
  try {
    const env = { ...process.env, PUBLISH_ADAPTER: process.env.PUBLISH_ADAPTER ?? "hub" };
    const adapter = selectPublishAdapter(env, { exportDir: process.env.EXPORT_DIR ?? "exports" });
    const result = await publishApprovedItem(getDb(), { contentItemId: id, adapter });
    return NextResponse.json({ published: true, address: result.outputRef });
  } catch (error) {
    if (error instanceof PublishBlockedError) return NextResponse.json({ error: error.message }, { status: 409 });
    return NextResponse.json({ error: "Could not publish. Nothing was changed." }, { status: 500 });
  }
}
