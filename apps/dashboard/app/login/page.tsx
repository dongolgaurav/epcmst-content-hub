"use client";

// One page for both: sign in, or create an account.
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useActionState, useState } from "react";
import brand from "@content-hub/design-tokens/brand.json";
import { Panel } from "../../components/Panel";
import { signIn, signInWithGitHub, signUp, type AuthState } from "./actions";

// Messages for a GitHub sign-in that came back without finishing.
const githubErrors: Record<string, string> = {
  github: "GitHub sign-in did not finish. Try again, or use your email and password.",
  "github-email": "Your GitHub account did not share an email address, so we could not sign you in. Use your email and password instead.",
};

const initial: AuthState = { error: null, notice: null };
const fieldClass =
  "mt-1 w-full rounded-button border border-charcoal/15 bg-surface-white px-3 py-2.5 text-sm text-charcoal focus:border-primary focus:outline-none";

function LoginForm() {
  // Arrives here after choosing a new password: the temporary reset sign-in has ended.
  const params = useSearchParams();
  const passwordUpdated = params.get("reset") === "done";
  const githubError = githubErrors[params.get("error") ?? ""] ?? null;
  const [creating, setCreating] = useState(params.get("create") === "1");
  const [state, formAction, pending] = useActionState(creating ? signUp : signIn, initial);

  return (
    <main className="flex min-h-screen items-center justify-center bg-surface-light px-6">
      <div className="w-full max-w-sm space-y-6">
        <p className="text-center text-lg font-bold tracking-heading text-charcoal">{brand.wordmark}</p>
        <Panel>
          <h1 className="text-2xl font-bold tracking-heading text-charcoal">
            {creating ? "Create an account" : "Sign in"}
          </h1>
          {passwordUpdated && !creating && (
            <p role="status" className="mt-4 rounded-button border border-primary p-3 text-sm text-charcoal">
              Password updated. Sign in with your new password.
            </p>
          )}
          {githubError && (
            <p role="alert" className="mt-4 rounded-button border border-tan-accent bg-surface-light p-3 text-sm text-charcoal">
              {githubError}
            </p>
          )}

          <form action={signInWithGitHub} className="mt-6">
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-3 rounded-button border border-charcoal/20 bg-surface-white px-5 py-3 text-sm font-bold text-charcoal hover:border-charcoal/40"
            >
              <svg aria-hidden="true" viewBox="0 0 16 16" className="h-5 w-5" fill="currentColor">
                <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
              </svg>
              Continue with GitHub
            </button>
            <p className="mt-2 text-center text-xs text-charcoal/60">
              By continuing with GitHub you agree to the{" "}
              <Link href="/privacy" className="font-bold text-primary hover:underline">privacy note</Link>.
            </p>
          </form>

          <div className="mt-6 flex items-center gap-3 text-xs uppercase tracking-widest text-charcoal/50">
            <span className="h-px flex-1 bg-charcoal/15" />
            or with email
            <span className="h-px flex-1 bg-charcoal/15" />
          </div>
          <form action={formAction} className="mt-6 space-y-4" key={creating ? "create" : "signin"}>
            <label className="block text-xs font-bold uppercase tracking-widest text-charcoal/70">
              Email
              <input name="email" type="email" autoComplete="email" required className={fieldClass} />
            </label>
            <label className="block text-xs font-bold uppercase tracking-widest text-charcoal/70">
              Password
              <input
                name="password"
                type="password"
                autoComplete={creating ? "new-password" : "current-password"}
                minLength={creating ? 8 : undefined}
                required
                className={fieldClass}
              />
            </label>
            {creating && <p className="text-xs text-charcoal/60">At least 8 characters.</p>}
            {creating && (
              <label className="flex items-start gap-3 text-sm text-charcoal">
                <input name="consent" type="checkbox" value="yes" required className="mt-1 h-4 w-4 shrink-0 accent-primary" />
                <span>
                  I have read the{" "}
                  <Link href="/privacy" className="font-bold text-primary hover:underline">privacy note</Link>{" "}
                  and agree to my email address being kept to sign me in.
                </span>
              </label>
            )}
            {!creating && (
              <p className="text-right text-xs">
                <Link href="/forgot-password" className="font-bold text-primary hover:underline">Forgot your password?</Link>
              </p>
            )}

            {state.error && (
              <p role="alert" className="rounded-button border border-tan-accent bg-surface-light p-3 text-sm text-charcoal">
                {state.error}
              </p>
            )}
            {state.notice && (
              <p role="status" className="rounded-button border border-primary p-3 text-sm text-charcoal">
                {state.notice}
              </p>
            )}

            <button
              type="submit"
              disabled={pending}
              className="w-full rounded-button bg-primary px-5 py-3 text-sm font-bold uppercase tracking-wide text-surface-white hover:opacity-90 disabled:opacity-60"
            >
              {pending ? "One moment…" : creating ? "Create account" : "Sign in"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-charcoal/70">
            {creating ? "Already have an account?" : "New here?"}{" "}
            <button type="button" onClick={() => setCreating(!creating)} className="font-bold text-primary hover:underline">
              {creating ? "Sign in" : "Create an account"}
            </button>
          </p>
          <p className="mt-3 text-center text-xs text-charcoal/60">
            <Link href="/privacy" className="hover:underline">Privacy note</Link>
          </p>
        </Panel>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
