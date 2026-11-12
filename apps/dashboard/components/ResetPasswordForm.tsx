"use client";

import { useActionState } from "react";
import { updatePassword, type ResetState } from "../app/reset-password/actions";
import { MIN_PASSWORD_LENGTH } from "../lib/password";
import { Panel } from "./Panel";

const initial: ResetState = { error: null };
const fieldClass =
  "mt-1 w-full rounded-button border border-charcoal/15 bg-surface-white px-3 py-2.5 text-sm text-charcoal focus:border-primary focus:outline-none";

export function ResetPasswordForm() {
  const [state, formAction, pending] = useActionState(updatePassword, initial);

  return (
    <Panel>
      <h1 className="text-2xl font-bold tracking-heading text-charcoal">Choose a new password</h1>
      <form action={formAction} className="mt-6 space-y-4">
        <label className="block text-xs font-bold uppercase tracking-widest text-charcoal/70">
          New password
          <input name="password" type="password" autoComplete="new-password" minLength={MIN_PASSWORD_LENGTH} required className={fieldClass} />
        </label>
        <label className="block text-xs font-bold uppercase tracking-widest text-charcoal/70">
          Type it again
          <input name="confirm" type="password" autoComplete="new-password" minLength={MIN_PASSWORD_LENGTH} required className={fieldClass} />
        </label>
        <p className="text-xs text-charcoal/60">At least {MIN_PASSWORD_LENGTH} characters.</p>

        {state.error && (
          <p role="alert" className="rounded-button border border-tan-accent bg-surface-light p-3 text-sm text-charcoal">{state.error}</p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-button bg-primary px-5 py-3 text-sm font-bold uppercase tracking-wide text-surface-white hover:opacity-90 disabled:opacity-60"
        >
          {pending ? "One moment…" : "Save new password"}
        </button>
      </form>
    </Panel>
  );
}
