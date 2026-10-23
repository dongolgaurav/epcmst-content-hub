"use server";

// Create account, sign in and sign out. They run on the server so the session
// cookie is set there, and so the person's own user row can be created with
// the owner connection on first sign-in.
import { redirect } from "next/navigation";
import { ensureAppUser } from "@content-hub/core";
import { getDb } from "../../lib/db";
import { createSupabaseServerClient } from "../../lib/supabase/server";

export type AuthState = { error: string | null; notice: string | null };

const MIN_PASSWORD_LENGTH = 8;

function readCredentials(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  return { email, password };
}

function validate(email: string, password: string, creating: boolean): string | null {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Enter a valid email address.";
  if (!password) return "Enter your password.";
  if (creating && password.length < MIN_PASSWORD_LENGTH) {
    return `Choose a password with at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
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
  redirect("/inbox");
}

export async function signUp(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const { email, password } = readCredentials(formData);
  const problem = validate(email, password, true);
  if (problem) return { error: problem, notice: null };

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signUp({ email, password });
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
  redirect("/inbox");
}

export async function signOut() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/login");
}
