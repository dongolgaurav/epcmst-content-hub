"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import brand from "@content-hub/design-tokens/brand.json";
import { Panel } from "@content-hub/hub-kit/components/Panel";
import { Button } from "@content-hub/hub-kit/components/Button";
import { Flash } from "@content-hub/hub-kit/components/Flash";
import { createSupabaseBrowserClient } from "../../lib/supabase/browser";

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
    <main className="flex min-h-screen items-center justify-center bg-bg px-4">
      <div className="flex w-full max-w-sm flex-col gap-4">
        <p className="text-center font-display text-lg font-semibold">{brand.wordmark} Content Hub</p>
        <Panel heading="Sign in">
          {notAllowed && <Flash tone="bad">This Google account does not have access to the content hub.</Flash>}
          <Button variant="primary" onClick={signIn} className="w-full justify-center">
            Sign in with Google
          </Button>
        </Panel>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<main className="p-6 text-muted">Loading…</main>}>
      <LoginForm />
    </Suspense>
  );
}
