"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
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
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-4 p-6">
      <h1 className="text-2xl font-bold">Sign in</h1>
      {notAllowed && (
        <p role="alert" className="text-sm text-red-700">
          This Google account does not have access to the content hub.
        </p>
      )}
      <button
        type="button"
        onClick={signIn}
        className="rounded-md bg-blue-700 px-4 py-2 font-bold uppercase text-white"
      >
        Sign in with Google
      </button>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<main className="p-6">Loading…</main>}>
      <LoginForm />
    </Suspense>
  );
}
