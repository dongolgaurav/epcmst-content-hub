import { getWorkspaceBySlug, listCategoryCoverage, listRecentActivity } from "@content-hub/core";
import { AUTO_RUN_KIND } from "../../../lib/news-agent/auto-run";
import { getDb } from "../../../lib/db";
import { TitleBand } from "../../../components/TitleBand";
import { Panel } from "../../../components/Panel";

type Load =
  | { state: "no-workspace" }
  | { state: "failed" }
  | {
      state: "ok";
      categories: Awaited<ReturnType<typeof listCategoryCoverage>>;
      runs: Awaited<ReturnType<typeof listRecentActivity>>;
    };

async function load(): Promise<Load> {
  try {
    const db = getDb();
    const ws = await getWorkspaceBySlug(db, process.env.WORKSPACE_SLUG ?? "example");
    if (!ws) return { state: "no-workspace" };
    const [categories, runs] = await Promise.all([listCategoryCoverage(db, ws.id), listRecentActivity(db, ws.id, AUTO_RUN_KIND, 7)]);
    return { state: "ok", categories, runs };
  } catch {
    return { state: "failed" };
  }
}

// Coverage: each keyword category, how many of its keywords have a published article, and any gaps.
export default async function CoveragePage() {
  const data = await load();

  return (
    <>
      <TitleBand eyebrow="Coverage" title="Where your coverage is strong, and where it is missing." accent="missing" />
      <main className="mx-auto max-w-6xl px-6 py-10">
        {data.state === "failed" && <Panel><p className="text-charcoal/70">Coverage could not be counted right now. Try again shortly.</p></Panel>}
        {data.state === "no-workspace" && <Panel><p className="text-charcoal/70">No workspace is set up yet. Ask your developer to add one.</p></Panel>}
        {data.state === "ok" && data.categories.length === 0 && (
          <Panel><p className="text-charcoal/70">No keyword categories are set up yet.</p></Panel>
        )}
        {data.state === "ok" && data.categories.length > 0 && (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {data.categories.map((cat) => {
              const pct = cat.keywordCount === 0 ? 0 : Math.round((cat.coveredCount / cat.keywordCount) * 100);
              const gap = cat.coveredCount === 0;
              return (
                <Panel key={cat.id}>
                  <p className="text-xs font-bold uppercase tracking-widest text-primary">{cat.label}</p>
                  <p className="mt-3 text-2xl font-bold text-charcoal">
                    {cat.coveredCount}{" "}
                    <span className="text-base font-normal text-charcoal/70">of {cat.keywordCount} keywords covered</span>
                  </p>
                  <div className="mt-4 h-2 w-full rounded-button bg-charcoal/10" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                    <div className="h-2 rounded-button bg-primary" style={{ width: `${pct}%` }} />
                  </div>
                  {gap && (
                    <span className="mt-4 inline-block rounded-button bg-tan-accent px-3 py-1 text-xs font-bold uppercase tracking-widest text-surface-white">
                      Gap
                    </span>
                  )}
                </Panel>
              );
            })}
          </div>
        )}
        {data.state === "ok" && (
          <section aria-labelledby="runs-heading" className="mt-12 space-y-4">
            <h2 id="runs-heading" className="text-xl font-bold tracking-heading">Automatic news runs</h2>
            {data.runs.length === 0 && (
              <Panel><p className="text-charcoal/70">No automatic runs yet. The first one runs tomorrow morning, or press Run now in the Inbox.</p></Panel>
            )}
            {data.runs.map((run) => {
              const d = run.detail as Record<string, unknown>;
              const n = (k: string) => (typeof d[k] === "number" ? (d[k] as number) : 0);
              const problems = Array.isArray(d.problems) ? (d.problems as unknown[]).filter((p): p is string => typeof p === "string") : [];
              const when = new Date(run.createdAt).toLocaleString("en-CA", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Edmonton" });
              return (
                <Panel key={run.id}>
                  <div className="flex flex-col gap-1 md:flex-row md:items-baseline md:justify-between">
                    <p className="font-bold text-charcoal">{when}</p>
                    <p className="text-xs uppercase tracking-widest text-charcoal/60">
                      {d.trigger === "button" ? "Run now" : "Morning run"} · past {d.freshness === "week" ? "week" : "day"}
                    </p>
                  </div>
                  <p className="mt-2 text-sm text-charcoal">
                    {n("found")} stories found · {n("alreadySaved")} already saved · {n("picked")} picked · {n("drafted")} drafted · {n("perspectives")} with an AI perspective
                  </p>
                  {problems.length > 0 && <p className="mt-2 text-sm text-charcoal/70">{problems.join(" ")}</p>}
                </Panel>
              );
            })}
          </section>
        )}
      </main>
    </>
  );
}
