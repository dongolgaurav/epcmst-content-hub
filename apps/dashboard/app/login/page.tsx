"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import brand from "@content-hub/design-tokens/brand.json";
import { createSupabaseBrowserClient } from "../../lib/supabase/browser";
import { Panel } from "../../components/Panel";

function LoginForm() {
  const params = useSearchParams();
  const notAllowed = params.get("error") === "not-allowed";

  async function signIn() {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-surface-light px-6">
      <div className="w-full max-w-sm space-y-6">
        <p className="text-center text-lg font-bold tracking-heading text-charcoal">{brand.wordmark}</p>
        <Panel>
          <h1 className="text-2xl font-bold tracking-heading text-charcoal">Sign in</h1>
          {notAllowed && (
            <p role="alert" className="mt-4 rounded-button border border-tan-accent p-3 text-sm text-charcoal">
              This Google account does not have access to the content hub.
            </p>
          )}
          <button
            type="button"
            onClick={signIn}
            className="mt-6 w-full rounded-button bg-primary px-5 py-3 text-sm font-bold uppercase tracking-wide text-surface-white hover:opacity-90"
          >
            Sign in with Google
          </button>
        </Panel>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<main className="p-6 text-charcoal/70">Loading…</main>}>
      <LoginForm />
    </Suspense>
  );
}
