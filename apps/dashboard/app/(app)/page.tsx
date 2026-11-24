import Link from "next/link";
import {
  countPublishedSince,
  getMarketFigures,
  getWorkspaceBySlug,
  listApprovedForPublish,
  listDraftsForReview,
  listRecentActivity,
  periodLabel,
  type MarketFigure,
} from "@content-hub/core";
import { getDb } from "../../lib/db";
import { requireUser } from "../../lib/session";
import { loadWorkspaceForPicker } from "../../lib/picker-options";
import { AUTO_RUN_KIND } from "../../lib/news-agent/auto-run";
import { Panel } from "../../components/Panel";
import { PublishButton } from "../../components/PublishButton";
import { RunNowButton } from "../../components/RunNowButton";

export const dynamic = "force-dynamic";

const TIME_ZONE = "America/Edmonton";
const DAY = 86_400_000;

type Load =
  | { state: "failed" }
  | {
      state: "ok";
      newToday: Awaited<ReturnType<typeof listDraftsForReview>>;
      waiting: number;
      approved: Awaited<ReturnType<typeof listApprovedForPublish>>;
      publishedThisMonth: number;
      lastRun: { at: Date; detail: Record<string, unknown> } | null;
    };

async function load(): Promise<Load> {
  try {
    const db = getDb();
    const ws = await getWorkspaceBySlug(db, process.env.WORKSPACE_SLUG ?? "example");
    if (!ws) return { state: "failed" };
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const [drafts, approved, publishedThisMonth, runs] = await Promise.all([
      listDraftsForReview(db, ws.id),
      listApprovedForPublish(db, ws.id),
      countPublishedSince(db, ws.id, monthStart),
      listRecentActivity(db, ws.id, AUTO_RUN_KIND, 1),
    ]);
    const newToday = drafts.filter((d) => now.getTime() - new Date(d.createdAt).getTime() < DAY);
    return {
      state: "ok",
      newToday,
      waiting: drafts.length,
      approved,
      publishedThisMonth,
      lastRun: runs[0] ? { at: new Date(runs[0].createdAt), detail: runs[0].detail as Record<string, unknown> } : null,
    };
  } catch {
    return { state: "failed" };
  }
}

function greeting(now: Date): string {
  const hour = Number(new Intl.DateTimeFormat("en-CA", { hour: "numeric", hourCycle: "h23", timeZone: TIME_ZONE }).format(now));
  return hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
}

const time = (d: Date) => d.toLocaleTimeString("en-CA", { hour: "numeric", minute: "2-digit", timeZone: TIME_ZONE });
const n = (detail: Record<string, unknown>, key: string) => (typeof detail[key] === "number" ? (detail[key] as number) : 0);
const thumbOf = (fm: unknown) => {
  const h = (fm as Record<string, unknown> | null)?.heroImage as Record<string, unknown> | undefined;
  return h && typeof h.thumb === "string" && h.thumb.startsWith("https://images.unsplash.com/") ? h.thumb : null;
};

// Home: what needs doing today, at a glance. The Inbox has the full lists.
export default async function HomePage() {
  await requireUser();
  const data = await load();
  const workspace = loadWorkspaceForPicker();
  const topics = workspace?.config.autoSearch.topics ?? [];
  const location = workspace?.config.autoSearch.location === "usa" ? "the USA" : "Canada";
  let figures: MarketFigure[] = [];
  try {
    figures = workspace ? await getMarketFigures(workspace.config.marketFigures) : [];
  } catch {
    figures = [];
  }
  const now = new Date();
  const today = now.toLocaleDateString("en-CA", { weekday: "long", month: "long", day: "numeric", timeZone: TIME_ZONE });
  const hubUrl = (process.env.HUB_PUBLIC_URL ?? "").replace(/\/+$/, "");

  if (data.state === "failed") {
    return (
      <main className="mx-auto max-w-6xl px-6 py-10">
        <Panel><p className="text-charcoal/70">Today&apos;s summary could not be loaded. Refresh the page to try again.</p></Panel>
      </main>
    );
  }

  const newCount = data.newToday.length;
  const runToday = data.lastRun && now.getTime() - data.lastRun.at.getTime() < DAY ? data.lastRun : null;
  const headline =
    newCount === 0 ? "No new drafts yet today." : newCount === 1 ? "1 new draft is waiting." : `${newCount} new drafts are waiting.`;

  return (
    <>
      <section className="bg-charcoal text-surface-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-12 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-surface-white/70">{today}</p>
            <h1 className="mt-2 text-4xl font-bold leading-tight tracking-heading md:text-5xl">
              {greeting(now)}. {headline}
            </h1>
            <p className="mt-3 text-surface-white/80">
              {runToday
                ? `Found for you at ${time(runToday.at)} from your ${topics.length} topics in ${location}.`
                : `New stories are searched each morning from your ${topics.length} topics in ${location}.`}
            </p>
          </div>
          <Link href="/inbox" className="shrink-0 rounded-button bg-primary px-6 py-3.5 text-center text-sm font-bold uppercase tracking-wide text-surface-white hover:opacity-90">
            Review drafts
          </Link>
        </div>
      </section>

      <main className="mx-auto max-w-6xl space-y-8 px-6 py-10">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <Link href="/inbox" className="rounded-card border border-charcoal/15 border-t-[3px] border-t-primary bg-surface-white p-5 shadow-sm hover:shadow">
            <p className="text-xs font-bold uppercase tracking-widest text-primary">New today</p>
            <p className="mt-2 text-4xl font-bold tracking-heading text-charcoal">{newCount}</p>
            <p className="mt-1 text-sm text-charcoal/70">{data.waiting} waiting in total</p>
          </Link>
          <Link href="/inbox" className="rounded-card border border-charcoal/15 border-t-[3px] border-t-primary bg-surface-white p-5 shadow-sm hover:shadow">
            <p className="text-xs font-bold uppercase tracking-widest text-primary">Ready to publish</p>
            <p className="mt-2 text-4xl font-bold tracking-heading text-charcoal">{data.approved.length}</p>
            <p className="mt-1 text-sm text-charcoal/70">approved articles</p>
          </Link>
          <a href={hubUrl ? `${hubUrl}/resources/news` : "/inbox"} className="rounded-card border border-charcoal/15 border-t-[3px] border-t-primary bg-surface-white p-5 shadow-sm hover:shadow">
            <p className="text-xs font-bold uppercase tracking-widest text-primary">Published this month</p>
            <p className="mt-2 text-4xl font-bold tracking-heading text-charcoal">{data.publishedThisMonth}</p>
            <p className="mt-1 text-sm text-charcoal/70">on the public site</p>
          </a>
          <Link href="/my-decisions" className="rounded-card border border-charcoal/15 border-t-[3px] border-t-tan-accent bg-surface-white p-5 shadow-sm hover:shadow">
            <p className="text-xs font-bold uppercase tracking-widest text-slate-navy">Last automatic run</p>
            {data.lastRun ? (
              <>
                <p className="mt-2 text-xl font-bold text-charcoal">
                  {runToday ? `Today at ${time(data.lastRun.at)}` : data.lastRun.at.toLocaleDateString("en-CA", { month: "short", day: "numeric", timeZone: TIME_ZONE })}
                </p>
                <p className="mt-1 text-sm text-charcoal/70">
                  {n(data.lastRun.detail, "found")} found · {n(data.lastRun.detail, "picked")} picked · {n(data.lastRun.detail, "drafted")} drafted
                </p>
              </>
            ) : (
              <p className="mt-2 text-sm text-charcoal/70">No runs yet.</p>
            )}
          </Link>
        </div>

        <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
          <div className="min-w-0 flex-1 space-y-8">
            <section aria-labelledby="publish-h" className="space-y-4">
              <h2 id="publish-h" className="text-xl font-bold tracking-heading">Ready to publish</h2>
              {data.approved.length === 0 && (
                <Panel><p className="text-charcoal/70">Nothing is waiting to be published. Approve a draft and it will appear here.</p></Panel>
              )}
              {data.approved.slice(0, 5).map((item) => {
                const thumb = thumbOf(item.frontmatter);
                return (
                  <div key={item.id} className="flex flex-col gap-4 rounded-card border border-charcoal/15 bg-surface-white p-4 shadow-sm sm:flex-row sm:items-center">
                    {thumb ? (
                      // eslint-disable-next-line @next/next/no-img-element -- Unsplash asks for its own image address
                      <img src={thumb} alt="" className="h-14 w-24 shrink-0 rounded object-cover" />
                    ) : (
                      <div className="h-14 w-24 shrink-0 rounded bg-surface-light" aria-hidden="true" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-charcoal">{item.title}</p>
                      <p className="mt-1 text-xs text-charcoal/60">{item.targetKeywords[0] ?? "News"}</p>
                    </div>
                    <PublishButton id={item.id} className="" />
                  </div>
                );
              })}
            </section>

            <section aria-labelledby="new-h" className="space-y-4">
              <h2 id="new-h" className="text-xl font-bold tracking-heading">New today</h2>
              {newCount === 0 && (
                <Panel><p className="text-charcoal/70">No new drafts yet today. The morning run adds them, or press Run now.</p></Panel>
              )}
              {data.newToday.slice(0, 5).map((draft) => {
                const fm = (draft.frontmatter ?? {}) as Record<string, unknown>;
                const score = typeof fm.relevanceScore === "number" ? fm.relevanceScore : null;
                return (
                  <div key={draft.id} className="flex flex-col gap-3 rounded-card border border-charcoal/15 bg-surface-white p-4 shadow-sm sm:flex-row sm:items-center">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap gap-2">
                        {fm.origin === "automatic" && (
                          <span className="rounded-button bg-primary px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-surface-white">Found for you</span>
                        )}
                        {score !== null && (
                          <span className="rounded-button border border-primary px-2 py-0.5 text-xs font-bold text-primary">Relevance {Math.round(score * 100)}%</span>
                        )}
                      </div>
                      <p className="mt-2 font-bold text-charcoal">{draft.title}</p>
                    </div>
                    <Link href={`/review/${draft.id}`} className="shrink-0 rounded-button border-2 border-primary px-4 py-2 text-center text-sm font-bold uppercase tracking-wide text-primary hover:bg-primary hover:text-surface-white">
                      Review
                    </Link>
                  </div>
                );
              })}
              <Link href="/inbox" className="inline-block text-sm font-bold uppercase tracking-wide text-primary hover:underline">
                See all drafts in the Inbox →
              </Link>
            </section>
          </div>

          <aside className="w-full space-y-5 lg:w-80">
            <Panel>
              <h2 className="text-sm font-bold uppercase tracking-widest text-primary">Quick actions</h2>
              <div className="mt-4 flex flex-col gap-3">
                <RunNowButton fullWidth />
                <Link href="/research" className="rounded-button border-2 border-primary px-4 py-2.5 text-center text-sm font-bold uppercase tracking-wide text-primary hover:bg-primary hover:text-surface-white">
                  Search a topic
                </Link>
                {hubUrl && (
                  <a href={`${hubUrl}/`} target="_blank" rel="noopener" className="rounded-button border-2 border-primary px-4 py-2.5 text-center text-sm font-bold uppercase tracking-wide text-primary hover:bg-primary hover:text-surface-white">
                    Open the public site ↗
                  </a>
                )}
              </div>
            </Panel>

            {figures.length > 0 && (
              <Panel>
                <h2 className="text-sm font-bold uppercase tracking-widest text-primary">Market figures</h2>
                <ul className="mt-3 space-y-3 text-sm">
                  {figures.map((f) => (
                    <li key={f.label}>
                      <span className="text-charcoal/70">{f.label}</span>
                      <br />
                      <strong className="text-charcoal">{f.value}</strong>
                      {f.changePct !== null && (
                        <span className="font-bold text-primary"> {f.changePct >= 0 ? "▲" : "▼"} {Math.abs(f.changePct)}%</span>
                      )}
                    </li>
                  ))}
                </ul>
                <a href={figures[0].tableUrl} className="mt-3 inline-block text-xs text-charcoal/70 hover:underline">
                  Statistics Canada, {periodLabel(figures[0].period)} (2023 = 100)
                </a>
              </Panel>
            )}

            {topics.length > 0 && (
              <Panel>
                <h2 className="text-sm font-bold uppercase tracking-widest text-primary">Topics watched</h2>
                <p className="mt-3 text-sm leading-relaxed text-charcoal">{topics.join(" · ")}</p>
                <p className="mt-2 text-xs text-charcoal/70">Searched every morning, {location} only.</p>
              </Panel>
            )}
          </aside>
        </div>
      </main>
    </>
  );
}
