import { getWorkspaceBySlug, listCategoryCoverage } from "@content-hub/core";
import { getDb } from "../../../lib/db";
import { Panel } from "@content-hub/hub-kit/components/Panel";
import { EmptyState } from "@content-hub/hub-kit/components/EmptyState";
import { Pill } from "@content-hub/hub-kit/components/Pill";

type Load =
  | { state: "no-workspace" }
  | { state: "failed" }
  | { state: "ok"; categories: Awaited<ReturnType<typeof listCategoryCoverage>> };

async function load(): Promise<Load> {
  try {
    const db = getDb();
    const ws = await getWorkspaceBySlug(db, process.env.WORKSPACE_SLUG ?? "example");
    if (!ws) return { state: "no-workspace" };
    return { state: "ok", categories: await listCategoryCoverage(db, ws.id) };
  } catch {
    return { state: "failed" };
  }
}

// The detail behind the Desk's "keyword coverage" scorecard: every category, with its gaps.
export default async function CoveragePage() {
  const data = await load();

  return (
    <div className="flex flex-col gap-5">
      <h1 className="font-display text-[34px] font-semibold leading-tight">Coverage</h1>

      {data.state === "failed" && <EmptyState>Coverage could not be counted right now. Try again shortly.</EmptyState>}
      {data.state === "no-workspace" && <EmptyState>No workspace is set up yet. Ask your developer to add one.</EmptyState>}
      {data.state === "ok" && data.categories.length === 0 && <EmptyState>No keyword categories are set up yet.</EmptyState>}

      {data.state === "ok" && data.categories.length > 0 && (
        <div className="grid grid-cols-1 gap-4 min-[640px]:grid-cols-2 min-[960px]:grid-cols-3">
          {data.categories.map((cat) => {
            const pct = cat.keywordCount === 0 ? 0 : Math.round((cat.coveredCount / cat.keywordCount) * 100);
            const gap = cat.coveredCount === 0;
            return (
              <Panel key={cat.id} heading={cat.label}>
                <p className="font-display text-[28px] font-semibold leading-none tabular-nums">
                  {cat.coveredCount}
                  <span className="ml-2 text-base font-normal text-muted">of {cat.keywordCount} keywords</span>
                </p>
                <div className="h-1.5 bg-line">
                  <div className={`h-full ${gap ? "bg-warn" : "bg-good"}`} style={{ width: `${pct}%` }} />
                </div>
                {gap && <Pill tone="new">Gap</Pill>}
              </Panel>
            );
          })}
        </div>
      )}
    </div>
  );
}
