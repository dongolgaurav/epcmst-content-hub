// Finishes Google sign-in. Exchanges the code for a session, checks the email
// allow-list, and creates the app_user row on first sign-in.
import { NextResponse, type NextRequest } from "next/server";
import { ensureAppUser } from "@content-hub/core";
import { getDb } from "../../../lib/db";
import { createSupabaseServerClient } from "../../../lib/supabase/server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const origin = request.nextUrl.origin;

  if (!code) return NextResponse.redirect(`${origin}/login`);

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) return NextResponse.redirect(`${origin}/login`);

  const allowed = (process.env.ALLOWED_EMAIL ?? "").trim().toLowerCase();
  const email = (data.user.email ?? "").toLowerCase();
  if (!allowed || email !== allowed) {
    await supabase.auth.signOut();
    return NextResponse.redirect(`${origin}/login?error=not-allowed`);
  }

  await ensureAppUser(getDb(), { authUserId: data.user.id, email });
  return NextResponse.redirect(`${origin}/inbox`);
}
