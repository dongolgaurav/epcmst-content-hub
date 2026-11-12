"use client";

import Link from "next/link";
import { useActionState } from "react";
import { requestPasswordReset, type ForgotState } from "../app/forgot-password/actions";
import { Panel } from "./Panel";

const initial: ForgotState = { error: null, notice: null };
const fieldClass =
  "mt-1 w-full rounded-button border border-charcoal/15 bg-surface-white px-3 py-2.5 text-sm text-charcoal focus:border-primary focus:outline-none";

export function ForgotPasswordForm({ linkExpired }: { linkExpired: boolean }) {
  const [state, formAction, pending] = useActionState(requestPasswordReset, initial);

  return (
    <Panel>
      <h1 className="text-2xl font-bold tracking-heading text-charcoal">Reset your password</h1>
      <p className="mt-2 text-sm text-charcoal/70">Enter the email you signed up with and we will send you a link to choose a new password.</p>

      {linkExpired && !state.notice && (
        <p role="alert" className="mt-4 rounded-button border border-tan-accent bg-surface-light p-3 text-sm text-charcoal">
          That link has expired or was already used. Request a new one below.
        </p>
      )}

      <form action={formAction} className="mt-6 space-y-4">
        <label className="block text-xs font-bold uppercase tracking-widest text-charcoal/70">
          Email
          <input name="email" type="email" autoComplete="email" required className={fieldClass} />
        </label>

        {state.error && (
          <p role="alert" className="rounded-button border border-tan-accent bg-surface-light p-3 text-sm text-charcoal">{state.error}</p>
        )}
        {state.notice && (
          <p role="status" className="rounded-button border border-primary p-3 text-sm text-charcoal">{state.notice}</p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-button bg-primary px-5 py-3 text-sm font-bold uppercase tracking-wide text-surface-white hover:opacity-90 disabled:opacity-60"
        >
          {pending ? "One moment…" : "Send reset link"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-charcoal/70">
        <Link href="/login" className="font-bold text-primary hover:underline">Back to sign in</Link>
      </p>
    </Panel>
  );
}
