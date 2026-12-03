// Where GitHub sends the person back after they agree to sign in. It turns the
// one-time code into a signed-in session, makes sure the person has their own
// user row, and records the date they agreed to the privacy note (shown beside
// the GitHub button) the first time. Any failure goes back to the login page.
import { NextResponse, type NextRequest } from "next/server";
import { ensureAppUser } from "@content-hub/core";
import { getDb } from "../../../lib/db";
import { createSupabaseServerClient } from "../../../lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");

  // Only a path on this site: never follow a link to somewhere else.
  const rawNext = searchParams.get("next") ?? "/";
  const next = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/";
  const failed = NextResponse.redirect(`${origin}/login?error=github`);

  // GitHub or Supabase said no (the person cancelled, or GitHub sign-in is switched off).
  if (!code || searchParams.get("error")) return failed;

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) return failed;

  const user = data.user;
  const email = (user.email ?? String(user.user_metadata?.email ?? "")).toLowerCase();
  if (!email) {
    // Without an email the account cannot be kept; sign them straight out again.
    await supabase.auth.signOut();
    return NextResponse.redirect(`${origin}/login?error=github-email`);
  }

  if (!user.user_metadata?.privacy_consent_at) {
    await supabase.auth.updateUser({ data: { privacy_consent_at: new Date().toISOString() } });
  }
  await ensureAppUser(getDb(), { authUserId: user.id, email });

  return NextResponse.redirect(`${origin}${next}`);
}
