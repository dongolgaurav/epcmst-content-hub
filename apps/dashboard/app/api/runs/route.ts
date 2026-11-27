// GET /api/runs: the last 10 automatic news runs, newest first: what each
// found, picked and drafted, and anything that failed. Signed-in people only.
import { NextResponse } from "next/server";
import { getWorkspaceBySlug, listRecentActivity } from "@content-hub/core";
import { getDb } from "@/lib/db";
import { AUTO_RUN_KIND } from "@/lib/news-agent/auto-run";
import { getCurrentUser } from "@/lib/session";

export async function GET() {
  if (!(await getCurrentUser())) return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  try {
    const db = getDb();
    const ws = await getWorkspaceBySlug(db, process.env.WORKSPACE_SLUG ?? "example");
    if (!ws) return NextResponse.json({ error: "This workspace is not set up yet." }, { status: 404 });
    const runs = await listRecentActivity(db, ws.id, AUTO_RUN_KIND, 10);
    return NextResponse.json({ runs: runs.map((r) => ({ at: r.createdAt, ...(r.detail as Record<string, unknown>) })) });
  } catch {
    return NextResponse.json({ error: "The run log could not be loaded." }, { status: 500 });
  }
}
