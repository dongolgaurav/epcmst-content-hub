"use client";

// Publish an approved article to the public site.
import { useActionState } from "react";
import { publishItem, type PublishState } from "../app/(app)/review/[id]/actions";
import { Button } from "./Button";

const initial: PublishState = { error: null };

export function PublishButton({ id, className = "mt-4" }: { id: string; className?: string }) {
  const [state, formAction, pending] = useActionState(publishItem, initial);
  return (
    <form action={formAction} className={`space-y-3 ${className}`}>
      <input type="hidden" name="id" value={id} />
      {state.error && (
        <p role="alert" className="rounded-button border border-tan-accent bg-surface-light p-3 text-sm text-charcoal">{state.error}</p>
      )}
      <Button type="submit" disabled={pending}>{pending ? "Publishing…" : "Publish"}</Button>
    </form>
  );
}
