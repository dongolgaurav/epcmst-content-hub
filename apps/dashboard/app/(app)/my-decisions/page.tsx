import { TitleBand } from "../../../components/TitleBand";
import { Panel } from "../../../components/Panel";
import { createSupabaseServerClient } from "../../../lib/supabase/server";
import { getWorkspaceBySlug, listRecentActivity } from "@content-hub/core";
import { getDb } from "../../../lib/db";
import { AUTO_RUN_KIND } from "../../../lib/news-agent/auto-run";

type Row = {
  id: string;
  decision: "approved" | "changes_requested" | "rejected";
  reason: string | null;
  take: string | null;
  created_at: string;
  content_item: { title: string } | null;
};

const LABEL: Record<Row["decision"], string> = {
  approved: "Approved",
  changes_requested: "Changes requested",
  rejected: "Rejected",
};

// The automatic news runs, newest first (the same record the Home page reads).
async function loadRuns() {
  try {
    const db = getDb();
    const ws = await getWorkspaceBySlug(db, process.env.WORKSPACE_SLUG ?? "example");
    if (!ws) return { failed: false, runs: [] as Awaited<ReturnType<typeof listRecentActivity>> };
    return { failed: false, runs: await listRecentActivity(db, ws.id, AUTO_RUN_KIND, 10) };
  } catch {
    return { failed: true, runs: [] as Awaited<ReturnType<typeof listRecentActivity>> };
  }
}

// Your own decisions, newest first, beside the log of automatic news runs.
// Decisions are read through the signed-in person's own session, not the owner
// connection, so the database's Row Level Security rules do the filtering:
// nobody can see anyone else's decisions here.
export default async function MyDecisionsPage() {
  const { failed: runsFailed, runs } = await loadRuns();
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("review")
    .select("id, decision, reason, take, created_at, content_item(title)")
    .order("created_at", { ascending: false })
    .limit(50)
    .overrideTypes<Row[], { merge: false }>();

  return (
    <>
      <TitleBand eyebrow="My decisions" title="What you have decided, and what ran for you." accent="ran for you" />
      <main className="mx-auto flex max-w-6xl flex-col gap-10 px-6 py-10 lg:flex-row lg:items-start">
        <section aria-labelledby="decisions-heading" className="min-w-0 flex-1 space-y-4">
        <h2 id="decisions-heading" className="text-xl font-bold tracking-heading">Your decisions</h2>
        {error && (
          <Panel><p className="text-charcoal/70">Your decisions could not be loaded. Refresh the page to try again.</p></Panel>
        )}
        {!error && data?.length === 0 && (
          <Panel>
            <p className="text-charcoal/70">
              You have not made any decisions yet. Approve or reject a draft and it will appear here.
            </p>
          </Panel>
        )}
        {data?.map((row) => (
          <Panel key={row.id}>
            <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
              <div className="min-w-0">
                <h2 className="text-lg font-bold text-charcoal">{row.content_item?.title ?? "Article no longer available"}</h2>
                {row.reason && <p className="mt-1 text-sm text-charcoal/70">{row.reason}</p>}
                {row.take && <p className="mt-1 text-sm text-charcoal/70">Your take: {row.take}</p>}
              </div>
              <div className="shrink-0 text-right">
                <span className="rounded-button bg-slate-navy px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-surface-white">
                  {LABEL[row.decision]}
                </span>
                <p className="mt-2 font-mono text-xs text-charcoal/60">{row.created_at.slice(0, 10)}</p>
              </div>
            </div>
          </Panel>
        ))}
        </section>

        <section aria-labelledby="runs-heading" className="w-full space-y-4 lg:w-96">
          <h2 id="runs-heading" className="text-xl font-bold tracking-heading">Automatic news runs</h2>
          {runsFailed && <Panel><p className="text-charcoal/70">The run log could not be loaded. Refresh the page to try again.</p></Panel>}
          {!runsFailed && runs.length === 0 && (
            <Panel><p className="text-charcoal/70">No automatic runs yet. The first one runs tomorrow morning, or press Run now on Home.</p></Panel>
          )}
          {runs.map((run) => {
            const d = run.detail as Record<string, unknown>;
            const n = (k: string) => (typeof d[k] === "number" ? (d[k] as number) : 0);
            const problems = Array.isArray(d.problems) ? (d.problems as unknown[]).filter((p): p is string => typeof p === "string") : [];
            const when = new Date(run.createdAt).toLocaleString("en-CA", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Edmonton" });
            return (
              <Panel key={run.id}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-bold text-charcoal">{when}</p>
                  <p className="text-xs uppercase tracking-widest text-charcoal/60">
                    {d.trigger === "button" ? "Run now" : "Morning run"} · past {d.freshness === "week" ? "week" : "day"}
                  </p>
                </div>
                <p className="mt-2 text-sm text-charcoal">
                  {n("found")} found · {n("alreadySaved")} already saved · {n("picked")} picked · {n("drafted")} drafted · {n("perspectives")} with an AI perspective
                </p>
                {problems.length > 0 && <p className="mt-2 text-sm text-charcoal/70">{problems.join(" ")}</p>}
              </Panel>
            );
          })}
        </section>
      </main>
    </>
  );
}
