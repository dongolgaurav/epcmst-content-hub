import Link from "next/link";
import { getWorkspaceBySlug, listApprovedForPublish, listDraftsForReview, listLowerRankedIdeas } from "@content-hub/core";
import { getDb } from "../../../lib/db";
import { TitleBand } from "../../../components/TitleBand";
import { Panel } from "../../../components/Panel";
import { Button } from "../../../components/Button";
import { RunNowButton } from "../../../components/RunNowButton";
import { PublishButton } from "../../../components/PublishButton";

type Load =
  | { state: "no-workspace" }
  | { state: "failed" }
  | {
      state: "ok";
      drafts: Awaited<ReturnType<typeof listDraftsForReview>>;
      approved: Awaited<ReturnType<typeof listApprovedForPublish>>;
      ideas: Awaited<ReturnType<typeof listLowerRankedIdeas>>;
    };

async function load(): Promise<Load> {
  try {
    const db = getDb();
    const ws = await getWorkspaceBySlug(db, process.env.WORKSPACE_SLUG ?? "example");
    if (!ws) return { state: "no-workspace" };
    const [drafts, approved, ideas] = await Promise.all([
      listDraftsForReview(db, ws.id),
      listApprovedForPublish(db, ws.id),
      listLowerRankedIdeas(db, ws.id),
    ]);
    return { state: "ok", drafts, approved, ideas };
  } catch {
    return { state: "failed" };
  }
}

// Inbox: approved articles ready to publish first, then drafts waiting for
// approval (new today, this week, earlier), then lower-ranked story ideas.
export default async function InboxPage() {
  const data = await load();

  return (
    <>
      <TitleBand eyebrow="Inbox" title="Drafts waiting for your decision." accent="decision" />
      <main className="mx-auto max-w-6xl space-y-10 px-6 py-10">
        {data.state === "failed" && (
          <Panel><p className="text-charcoal/70">Drafts could not be loaded. Refresh the page to try again.</p></Panel>
        )}
        {data.state === "no-workspace" && (
          <Panel><p className="text-charcoal/70">No workspace is set up yet. Ask your developer to add one.</p></Panel>
        )}

        {data.state === "ok" && data.approved.length > 0 && (
          <section aria-labelledby="approved-heading" className="space-y-6">
            <div>
              <h2 id="approved-heading" className="text-xl font-bold tracking-heading">Approved, ready to publish</h2>
              <p className="mt-1 text-sm text-charcoal/70">Publish puts the article on the public news site straight away.</p>
            </div>
            {data.approved.map((item) => (
              <Panel key={item.id}>
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="min-w-0 flex-1">
                    <h3 className="text-lg font-bold text-charcoal">{item.title}</h3>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {item.targetKeywords.map((k) => (
                        <span key={k} className="rounded-button border border-charcoal/15 px-2 py-0.5 text-xs text-charcoal/80">{k}</span>
                      ))}
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-start gap-2 md:items-end">
                    <PublishButton id={item.id} className="" />
                    <Link href={`/review/${item.id}`} className="text-xs font-bold uppercase tracking-wide text-primary hover:underline">
                      Open first
                    </Link>
                  </div>
                </div>
              </Panel>
            ))}
          </section>
        )}

        {data.state === "ok" && (
          <section aria-labelledby="drafts-heading" className="space-y-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div>
                <h2 id="drafts-heading" className="text-xl font-bold tracking-heading">Ready for review</h2>
                <p className="mt-1 text-sm text-charcoal/70">New stories are searched and drafted for you each morning.</p>
              </div>
              <RunNowButton />
            </div>
            {data.drafts.length === 0 && (
              <Panel><p className="text-charcoal/70">Nothing is waiting for your review yet. New drafts will appear here.</p></Panel>
            )}
            {groupByAge(data.drafts).map((group) => (
              <div key={group.label} className="space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-widest text-primary">{group.label}</h3>
                {group.items.map((draft) => {
                  const fm = (draft.frontmatter ?? {}) as Record<string, unknown>;
                  const score = typeof fm.relevanceScore === "number" ? fm.relevanceScore : null;
                  const reason = typeof fm.relevanceReason === "string" ? fm.relevanceReason : null;
                  const automatic = fm.origin === "automatic";
                  return (
                    <Panel key={draft.id}>
                      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                        <div className="min-w-0 flex-1">
                          <h4 className="text-lg font-bold text-charcoal">{draft.title}</h4>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {automatic && (
                              <span className="rounded-button bg-primary px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-surface-white">Found for you</span>
                            )}
                            {score !== null && (
                              <span className="rounded-button border border-primary px-2 py-0.5 text-xs font-bold text-primary">Relevance {Math.round(score * 100)}%</span>
                            )}
                            {draft.targetKeywords.map((k) => (
                              <span key={k} className="rounded-button border border-charcoal/15 px-2 py-0.5 text-xs text-charcoal/80">{k}</span>
                            ))}
                          </div>
                          {(reason ?? draft.scoreReasoning) && <p className="mt-3 text-sm text-charcoal/70">{reason ?? draft.scoreReasoning}</p>}
                          {draft.sourceUrl && (
                            <a href={draft.sourceUrl} className="mt-3 inline-block text-sm font-bold text-primary hover:underline">
                              Source article
                            </a>
                          )}
                        </div>
                        <Link
                          href={`/review/${draft.id}`}
                          className="shrink-0 rounded-button bg-primary px-5 py-2.5 text-center text-sm font-bold uppercase tracking-wide text-surface-white hover:opacity-90"
                        >
                          Review
                        </Link>
                      </div>
                    </Panel>
                  );
                })}
              </div>
            ))}
          </section>
        )}

        {data.state === "ok" && (
          <section aria-labelledby="ideas-heading" className="space-y-6">
            <h2 id="ideas-heading" className="text-xl font-bold tracking-heading">Other story ideas</h2>
            {data.ideas.length === 0 && (
              <Panel><p className="text-charcoal/70">No other ideas yet.</p></Panel>
            )}
            {data.ideas.map((idea) => (
              <Panel key={idea.id}>
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <h3 className="font-bold text-charcoal">{idea.title}</h3>
                    <p className="mt-1 text-sm text-charcoal/70">{idea.scoreReasoning}</p>
                  </div>
                  {/* Drafting on demand is wired in the vertical slice step. */}
                  <Button variant="secondary" disabled title="Available in a later step">Draft this</Button>
                </div>
              </Panel>
            ))}
          </section>
        )}
      </main>
    </>
  );
}

// Drafts split into "New today", "This week" and "Earlier", newest first.
function groupByAge<T extends { createdAt: Date }>(items: T[]) {
  const now = Date.now();
  const day = 86_400_000;
  const groups = [
    { label: "New today", items: items.filter((d) => now - new Date(d.createdAt).getTime() < day) },
    { label: "This week", items: items.filter((d) => { const age = now - new Date(d.createdAt).getTime(); return age >= day && age < 7 * day; }) },
    { label: "Earlier", items: items.filter((d) => now - new Date(d.createdAt).getTime() >= 7 * day) },
  ];
  return groups.filter((g) => g.items.length > 0);
}
