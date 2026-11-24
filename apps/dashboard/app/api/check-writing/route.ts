// Spelling and grammar check for the Review page. Signed-in people only. The
// text is sent to LanguageTool from the server, never from the browser.
import { NextResponse } from "next/server";
import { checkWriting } from "@/lib/integrations/languagetool";
import { getCurrentUser } from "@/lib/session";

export async function POST(request: Request) {
  if (!(await getCurrentUser())) return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  let text = "";
  try {
    const body = (await request.json()) as { text?: unknown };
    text = typeof body.text === "string" ? body.text.trim() : "";
  } catch {
    // handled below
  }
  if (!text) return NextResponse.json({ error: "There is no text to check." }, { status: 400 });
  try {
    return NextResponse.json({ issues: await checkWriting(text) });
  } catch (error) {
    console.warn("Writing check failed:", error instanceof Error ? error.message : "unknown error");
    return NextResponse.json(
      { error: "The spelling and grammar check is not available right now. You can still edit and approve." },
      { status: 502 },
    );
  }
}
