// Server-side session check used by every dashboard page.
// Two gates: a valid Supabase session, and the email must match ALLOWED_EMAIL.
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "./supabase/server";

export async function requireAllowedUser() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const allowed = (process.env.ALLOWED_EMAIL ?? "").trim().toLowerCase();
  if (!allowed || (user.email ?? "").toLowerCase() !== allowed) {
    await supabase.auth.signOut();
    redirect("/login?error=not-allowed");
  }

  return user;
}
