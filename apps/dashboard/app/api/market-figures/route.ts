// GET /api/market-figures: the Statistics Canada series listed in the workspace
// settings, latest value and change on the quarter. Signed-in people only.
import { NextResponse } from "next/server";
import { getMarketFigures } from "@content-hub/core";
import { loadWorkspaceForPicker } from "@/lib/picker-options";
import { getCurrentUser } from "@/lib/session";

export async function GET() {
  if (!(await getCurrentUser())) return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  const workspace = loadWorkspaceForPicker();
  if (!workspace) return NextResponse.json({ error: "The workspace settings could not be read." }, { status: 500 });
  try {
    return NextResponse.json({ source: "Statistics Canada", figures: await getMarketFigures(workspace.config.marketFigures) });
  } catch (error) {
    console.warn("Statistics Canada figures unavailable:", error instanceof Error ? error.message : "unknown error");
    return NextResponse.json({ error: "Statistics Canada figures are not available right now." }, { status: 502 });
  }
}
