// Where the emailed reset link lands. It turns the link's one-time code into a
// short sign-in so the person can choose a new password, then sends them on.
// A link that is expired, already used, or not valid goes back to the request page.
import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "../../../lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");

  // Only a path on this site: never follow a link to somewhere else.
  const rawNext = searchParams.get("next") ?? "/reset-password";
  const next = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/reset-password";

  const supabase = await createSupabaseServerClient();
  let ok = false;
  if (code) {
    // Link opened in the same browser that asked for the reset.
    ok = !(await supabase.auth.exchangeCodeForSession(code)).error;
  } else if (tokenHash && type === "recovery") {
    // Link that works in any browser (for example, asked on a laptop, opened on a phone).
    ok = !(await supabase.auth.verifyOtp({ type: "recovery", token_hash: tokenHash })).error;
  }

  return NextResponse.redirect(ok ? `${origin}${next}` : `${origin}/forgot-password?error=expired`);
}
