// Photo search for the Review page's "Change photo". Signed-in people only. The
// search goes to Unsplash from the server, so the key never reaches the browser.
import { NextResponse } from "next/server";
import { searchPhotos, unsplashConfigured } from "@/lib/integrations/unsplash";
import { getCurrentUser } from "@/lib/session";

export async function GET(request: Request) {
  if (!(await getCurrentUser())) return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  const q = (new URL(request.url).searchParams.get("q") ?? "").trim().slice(0, 100);
  if (!q) return NextResponse.json({ error: "Type what the photo should show." }, { status: 400 });
  if (!unsplashConfigured()) return NextResponse.json({ error: "Photo search is not set up yet." }, { status: 503 });
  try {
    return NextResponse.json({ photos: await searchPhotos(q, 6) });
  } catch (error) {
    console.warn("Photo search failed:", error instanceof Error ? error.message : "unknown error");
    return NextResponse.json({ error: "Photos cannot be searched right now. The article can be published without one." }, { status: 502 });
  }
}
