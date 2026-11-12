"use server";

// Saves the new password for the person the emailed link signed in, then signs
// them out so they sign in fresh. If nobody is signed in (the link was skipped
// or has expired) they are sent back to ask for a new one.
import { redirect } from "next/navigation";
import { ensureAppUser } from "@content-hub/core";
import { getDb } from "../../lib/db";
import { checkNewPassword } from "../../lib/password";
import { createSupabaseServerClient } from "../../lib/supabase/server";

export type ResetState = { error: string | null };

export async function updatePassword(_prev: ResetState, formData: FormData): Promise<ResetState> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/forgot-password?error=expired");

  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  const problem = checkNewPassword(password, confirm);
  if (problem) return { error: problem };

  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    if (error.code === "same_password") return { error: "Choose a password you have not used on this account before." };
    return { error: "Could not save the new password. Try again, or request a new link." };
  }

  // Make sure the person's own user row exists, as signing in does.
  if (user.email) await ensureAppUser(getDb(), { authUserId: user.id, email: user.email.toLowerCase() });

  // End the temporary sign-in from the emailed link. The person signs in fresh
  // with the new password, which also proves it works.
  await supabase.auth.signOut();
  redirect("/login?reset=done");
}
