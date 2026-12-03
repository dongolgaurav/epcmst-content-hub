"use server";

// Create account, sign in and sign out. They run on the server so the session
// cookie is set there, and so the person's own user row can be created with
// the owner connection on first sign-in.
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ensureAppUser } from "@content-hub/core";
import { getDb } from "../../lib/db";
import { checkNewPassword } from "../../lib/password";
import { createSupabaseServerClient } from "../../lib/supabase/server";

export type AuthState = { error: string | null; notice: string | null };

function readCredentials(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  return { email, password };
}

function validate(email: string, password: string, creating: boolean): string | null {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Enter a valid email address.";
  if (!password) return "Enter your password.";
  if (creating) return checkNewPassword(password);
  return null;
}

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const { email, password } = readCredentials(formData);
  const problem = validate(email, password, false);
  if (problem) return { error: problem, notice: null };

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) return { error: "That email and password do not match an account.", notice: null };

  await ensureAppUser(getDb(), { authUserId: data.user.id, email });
  redirect("/");
}

export async function signUp(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const { email, password } = readCredentials(formData);
  const problem = validate(email, password, true);
  if (problem) return { error: problem, notice: null };
  if (formData.get("consent") !== "yes") {
    return { error: "Please read the privacy note and tick the box to create an account.", notice: null };
  }

  const supabase = await createSupabaseServerClient();
  // The date of consent is kept with the account (sign-in provider metadata).
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { privacy_consent_at: new Date().toISOString() } },
  });
  if (error) {
    if (/already|registered/i.test(error.message)) {
      return { error: "An account with that email already exists. Sign in instead.", notice: null };
    }
    if (error.code === "email_provider_disabled" || error.code === "signup_disabled") {
      return { error: "Creating accounts is switched off right now.", notice: null };
    }
    if (error.status === 429) return { error: "Too many attempts. Wait a minute and try again.", notice: null };
    return { error: "Could not create the account. Try again.", notice: null };
  }
  // With email confirmation switched on, Supabase returns no session until the
  // link in the email is clicked.
  if (!data.session || !data.user) {
    return { error: null, notice: "Account created. Check your email for a link to confirm it, then sign in." };
  }

  await ensureAppUser(getDb(), { authUserId: data.user.id, email });
  redirect("/");
}

// Sends the person to GitHub to sign in. Supabase handles the exchange; GitHub
// returns them to /auth/callback on this site, which finishes the sign-in.
export async function signInWithGitHub() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "github",
    options: { redirectTo: `${proto}://${host}/auth/callback` },
  });
  if (error || !data.url) redirect("/login?error=github");
  redirect(data.url);
}

export async function signOut() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/login");
}
