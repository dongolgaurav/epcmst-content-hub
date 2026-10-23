import { TitleBand } from "../../../components/TitleBand";
import { Panel } from "../../../components/Panel";
import { createSupabaseServerClient } from "../../../lib/supabase/server";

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

// Your own decisions, newest first. This reads through the signed-in person's
// own session, not the owner connection, so the database's Row Level Security
// rules do the filtering: nobody can see anyone else's decisions here.
export default async function MyDecisionsPage() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("review")
    .select("id, decision, reason, take, created_at, content_item(title)")
    .order("created_at", { ascending: false })
    .limit(50)
    .overrideTypes<Row[], { merge: false }>();

  return (
    <>
      <TitleBand eyebrow="My decisions" title="What you have approved and rejected." accent="you" />
      <main className="mx-auto max-w-6xl space-y-4 px-6 py-10">
        {error && (
          <Panel><p className="text-charcoal/70">Your decisions could not be loaded. Refresh the page to try again.</p></Panel>
        )}
        {!error && data?.length === 0 && (
          <Panel>
            <p className="text-charcoal/70">
              You have not made any decisions yet. Approve or reject a draft from the Research page and it will appear here.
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
      </main>
    </>
  );
}
