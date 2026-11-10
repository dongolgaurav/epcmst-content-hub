"use client";

// The editable draft and its decision buttons, as one form. The side panels
// (keywords, checks, social posts) are drawn on the server and passed in.
import { useActionState, type ReactNode } from "react";
import { submitDecision, type ReviewState } from "../app/(app)/review/[id]/actions";
import { Button } from "./Button";
import { Panel } from "./Panel";

const initial: ReviewState = { error: null, notice: null };
const fieldClass =
  "mt-1 w-full rounded-button border border-charcoal/15 bg-surface-white px-3 py-2 text-charcoal focus:border-primary focus:outline-none disabled:bg-surface-light disabled:text-charcoal/70";
const labelClass = "mt-4 block text-xs font-bold uppercase tracking-widest text-charcoal/70";

export function ReviewEditor({
  id,
  title,
  body,
  canDecide,
  aside,
}: {
  id: string;
  title: string;
  body: string;
  canDecide: boolean;
  aside: ReactNode;
}) {
  const [state, formAction, pending] = useActionState(submitDecision, initial);

  return (
    <form action={formAction}>
      <input type="hidden" name="id" value={id} />
      <div className="grid gap-8 lg:grid-cols-3">
        <section className="space-y-6 lg:col-span-2" aria-labelledby="draft-heading">
          <Panel>
            <h2 id="draft-heading" className="text-lg font-bold tracking-heading">Draft</h2>
            <label htmlFor="draft-title" className={labelClass}>Title</label>
            <input id="draft-title" name="title" defaultValue={title} maxLength={200} disabled={!canDecide} className={fieldClass} />
            <label htmlFor="draft-body" className={labelClass}>Body</label>
            <textarea id="draft-body" name="body" defaultValue={body} rows={18} disabled={!canDecide} className={fieldClass} />
            {canDecide && (
              <p className="mt-2 text-xs text-charcoal/60">
                To approve, write a section headed <span className="font-mono">## Our perspective</span> with at least 40 characters of your own words.
              </p>
            )}
          </Panel>
        </section>

        <aside className="space-y-6" aria-label="Draft details">
          {aside}
          {canDecide && (
            <Panel>
              <label htmlFor="take" className="text-sm font-bold uppercase tracking-widest text-primary">Your take (optional)</label>
              <input id="take" name="take" maxLength={200} placeholder="One line" className={fieldClass} />
              <label htmlFor="reason" className={labelClass}>Reason if rejecting (optional)</label>
              <input id="reason" name="reason" maxLength={500} placeholder="One line" className={fieldClass} />
            </Panel>
          )}
        </aside>
      </div>

      {canDecide && (
        <div className="mt-8 space-y-4 rounded-card border border-charcoal/15 bg-surface-white p-6">
          {state.error && (
            <p role="alert" className="rounded-button border border-tan-accent bg-surface-light p-3 text-sm text-charcoal">{state.error}</p>
          )}
          {state.notice && <p role="status" className="text-sm font-bold text-primary">{state.notice}</p>}
          <div className="flex flex-wrap gap-3">
            <Button type="submit" name="intent" value="approve" disabled={pending}>
              {pending ? "Saving…" : "Approve"}
            </Button>
            <Button type="submit" name="intent" value="save" variant="secondary" disabled={pending}>
              Save changes
            </Button>
            <Button type="submit" name="intent" value="reject" variant="secondary" disabled={pending}>
              Reject
            </Button>
          </div>
        </div>
      )}
    </form>
  );
}
