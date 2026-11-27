"use client";

// One page for both: sign in, or create an account.
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useActionState, useState } from "react";
import brand from "@content-hub/design-tokens/brand.json";
import { Panel } from "../../components/Panel";
import { signIn, signUp, type AuthState } from "./actions";

const initial: AuthState = { error: null, notice: null };
const fieldClass =
  "mt-1 w-full rounded-button border border-charcoal/15 bg-surface-white px-3 py-2.5 text-sm text-charcoal focus:border-primary focus:outline-none";

function LoginForm() {
  // Arrives here after choosing a new password: the temporary reset sign-in has ended.
  const params = useSearchParams();
  const passwordUpdated = params.get("reset") === "done";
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
