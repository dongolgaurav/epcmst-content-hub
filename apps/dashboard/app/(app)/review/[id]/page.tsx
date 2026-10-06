import { checkDraftDepth, getDraftForReview } from "@content-hub/core";
import { getDb } from "../../../../lib/db";
import { requireAllowedUser } from "../../../../lib/session";
import { TitleBand } from "../../../../components/TitleBand";
import { Panel } from "../../../../components/Panel";
import { Button } from "../../../../components/Button";

// Default perspective heading. The workspace setting replaces this in the vertical slice step.
const PERSPECTIVE_HEADING = "Our perspective";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// One draft: read it, check the depth rules, and show the decision controls.
export default async function ReviewPage({ params }: PageProps<"/review/[id]">) {
  await requireAllowedUser();
  const { id } = await params;

  let found: Awaited<ReturnType<typeof getDraftForReview>> = null;
  let failed = false;
  if (UUID.test(id)) {
    try {
      found = await getDraftForReview(getDb(), id);
    } catch {
      failed = true;
    }
  }

  if (failed) {
    return (
      <>
        <TitleBand eyebrow="Review" title="Review this draft." />
        <main className="mx-auto max-w-6xl px-6 py-10">
          <Panel><p className="text-charcoal/70">This draft could not be opened. Try again in a moment.</p></Panel>
        </main>
      </>
    );
  }

  if (!found) {
    return (
      <>
        <TitleBand eyebrow="Review" title="Review this draft." />
        <main className="mx-auto max-w-6xl px-6 py-10">
          <Panel><p className="text-charcoal/70">This draft is not available. It may have been removed.</p></Panel>
        </main>
      </>
    );
  }

  const { item, variants } = found;
  const depth = checkDraftDepth(
    { targetKeywords: item.targetKeywords, body: item.body, sourceUrl: item.sourceUrl },
    PERSPECTIVE_HEADING,
  );
  const approved = item.status === "approved" || item.status === "published";
  const fieldClass = "mt-1 w-full rounded-button border border-charcoal/15 bg-surface-white px-3 py-2 text-charcoal";

  return (
    <>
      <TitleBand eyebrow="Review" title={item.title} />
      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Left: the draft, editable. */}
          <section className="space-y-6 lg:col-span-2" aria-labelledby="draft-heading">
            <Panel>
              <h2 id="draft-heading" className="text-lg font-bold tracking-heading">Draft</h2>
              <label htmlFor="draft-title" className="mt-4 block text-xs font-bold uppercase tracking-widest text-charcoal/70">Title</label>
              <input id="draft-title" defaultValue={item.title} className={fieldClass} />
              <label htmlFor="draft-body" className="mt-4 block text-xs font-bold uppercase tracking-widest text-charcoal/70">Body</label>
              <textarea id="draft-body" defaultValue={item.body} rows={18} className={fieldClass} />
            </Panel>
          </section>

          {/* Right: checks and extras. */}
          <aside className="space-y-6" aria-label="Draft details">
            <Panel>
              <h2 className="text-sm font-bold uppercase tracking-widest text-primary">Target keywords</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {item.targetKeywords.map((k) => (
                  <span key={k} className="rounded-button border border-charcoal/15 px-2 py-0.5 text-xs text-charcoal/80">{k}</span>
                ))}
              </div>
            </Panel>

            <Panel>
              <h2 className="text-sm font-bold uppercase tracking-widest text-primary">Perspective section</h2>
              {depth.ok ? (
                <p className="mt-3 text-sm text-charcoal">Filled in.</p>
              ) : (
                <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-charcoal">
                  {depth.problems.map((p) => <li key={p}>{p}</li>)}
                </ul>
              )}
            </Panel>

            <Panel>
              <h2 className="text-sm font-bold uppercase tracking-widest text-primary">Social posts</h2>
              {variants.length === 0 && <p className="mt-3 text-sm text-charcoal/70">No social posts yet.</p>}
              <ul className="mt-3 space-y-4">
                {variants.map((v) => (
                  <li key={v.id}>
                    <p className="text-xs font-bold uppercase tracking-widest text-charcoal/70">{v.channel}</p>
                    <p className="mt-1 text-sm text-charcoal">{v.body}</p>
                  </li>
                ))}
              </ul>
            </Panel>

            <Panel>
              <label htmlFor="take" className="text-sm font-bold uppercase tracking-widest text-primary">Your take (optional)</label>
              <input id="take" maxLength={200} placeholder="One line" className={fieldClass} />
            </Panel>
          </aside>
        </div>

        {approved ? (
          <Panel className="mt-8">
            <p className="font-bold text-charcoal">Approved. Your page is ready to publish.</p>
          </Panel>
        ) : (
          <div className="mt-8 flex flex-col gap-4 rounded-card border border-charcoal/15 bg-surface-white p-6 md:flex-row md:items-center md:justify-between">
            <p className="text-sm text-charcoal/70">Approving, editing and rejecting are switched on in the next step.</p>
            <div className="flex flex-wrap gap-3">
              <Button disabled>Approve</Button>
              <Button variant="secondary" disabled>Edit</Button>
              <Button variant="secondary" disabled>Reject</Button>
            </div>
          </div>
        )}
      </main>
    </>
  );
}
