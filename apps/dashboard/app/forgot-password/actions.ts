"use server";

// Asks Supabase to email a reset link. The answer is the same whether or not
// the address has an account, so this cannot be used to find out who is signed
// up. The link comes back to /auth/confirm on whichever site asked for it.
import { headers } from "next/headers";
import { createSupabaseServerClient } from "../../lib/supabase/server";

export type ForgotState = { error: string | null; notice: string | null };

export async function requestPasswordReset(_prev: ForgotState, formData: FormData): Promise<ForgotState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Enter a valid email address.", notice: null };

  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");

  const supabase = await createSupabaseServerClient();
  // Supabase only follows this address if it is on its allowed redirect list.
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${proto}://${host}/auth/confirm?next=/reset-password`,
  });

  if (error?.status === 429 || error?.code === "over_email_send_rate_limit") {
    return { error: "Too many requests. Wait a few minutes and try again.", notice: null };
  }
  if (error && (error.status ?? 500) >= 500) {
    return { error: "Could not send the email right now. Try again later.", notice: null };
  }
  return {
    error: null,
    notice: "If an account exists for that email, a reset link is on its way. Check your inbox and your spam folder.",
  };
}
