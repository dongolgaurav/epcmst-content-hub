// The Desk: pipeline strip, scorecards, the signal queue and the review gate.
// Shared by /inbox (nothing selected) and /review/[id] (one draft open), so both
// routes keep working and both show the same unified layout from docs/DESIGN.md.
import Link from "next/link";
import {
  checkDraftDepth,
  getApprovalStats,
  getDraftForReview,
  getPipelineCounts,
  getRecentActivity,
  getWorkspaceBySlug,
  listCategoryCoverage,
  listDraftsForReview,
  listKeywords,
  listLowerRankedIdeas,
} from "@content-hub/core";
import { StageStrip, type Stage } from "@content-hub/hub-kit/components/StageStrip";
import { Scorecard } from "@content-hub/hub-kit/components/Scorecard";
import { Panel } from "@content-hub/hub-kit/components/Panel";
import { Chip } from "@content-hub/hub-kit/components/Chip";
import { SignalRow, type SignalRowData } from "@content-hub/hub-kit/components/SignalRow";
import { EmptyState } from "@content-hub/hub-kit/components/EmptyState";
import { Button } from "@content-hub/hub-kit/components/Button";
import { Pill } from "@content-hub/hub-kit/components/Pill";
import { getDb } from "../lib/db";
import { ReviewGateActions } from "./ReviewGateActions";

const PERSPECTIVE_HEADING = "Our perspective";

function hostnameOf(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

function shortDate(d: Date): string {
  return d.toLocaleDateString("en-CA", { month: "short", day: "numeric" });
}

export async function DeskView({ selectedId }: { selectedId?: string }) {
  const db = getDb();
  const ws = await getWorkspaceBySlug(db, process.env.WORKSPACE_SLUG ?? "example");

  if (!ws) {
    return <EmptyState>No workspace is set up yet. Ask your developer to add one.</EmptyState>;
  }

  const [drafts, ideas, categories, keywords, pipeline, approval, activityLog] = await Promise.all([
    listDraftsForReview(db, ws.id),
    listLowerRankedIdeas(db, ws.id),
    listCategoryCoverage(db, ws.id),
    listKeywords(db, ws.id),
    getPipelineCounts(db, ws.id),
    getApprovalStats(db, ws.id),
    getRecentActivity(db, ws.id),
  ]);

  const totalKeywords = categories.reduce((n, c) => n + c.keywordCount, 0);
  const coveredKeywords = categories.reduce((n, c) => n + c.coveredCount, 0);
  const coveragePct = totalKeywords === 0 ? 0 : Math.round((coveredKeywords / totalKeywords) * 100);
  const approvalPct = approval.decided === 0 ? null : Math.round((approval.approved / approval.decided) * 100);

  const selectedDraft = selectedId ? drafts.find((d) => d.id === selectedId) : undefined;
  const draftDetail = selectedDraft ? await getDraftForReview(db, selectedDraft.id) : null;
  const selectedButMissing = !!selectedId && !draftDetail;

  const stages: [Stage, Stage, Stage, Stage] = [
    { label: "1 Signals matched", value: pipeline.signalsMatched, caption: "from your keywords" },
    { label: "2 Drafted by AI", value: pipeline.drafted, caption: "articles written" },
    { label: "3 Human gate", value: pipeline.inReview, caption: "waiting for approval", gate: true },
    { label: "4 Public hub", value: pipeline.published, caption: "live articles" },
  ];

  const reviewRows: SignalRowData[] = drafts.map((d) => ({
    id: d.id,
    source: hostnameOf(d.sourceUrl) ?? "Draft",
    date: "",
    headline: d.title,
    sourceUrl: d.sourceUrl ?? undefined,
    summary: d.scoreReasoning ?? d.description,
    matchedKeywords: d.targetKeywords,
    status: "review",
  }));
  const ideaRows: SignalRowData[] = ideas.map((i) => ({
    id: i.id,
    source: "Opportunity",
    date: "",
    headline: i.title,
    summary: i.scoreReasoning,
    matchedKeywords: i.matchedKeywords,
    status: "new",
  }));

  const depth = draftDetail
    ? checkDraftDepth(
        { targetKeywords: draftDetail.item.targetKeywords, body: draftDetail.item.body, sourceUrl: draftDetail.item.sourceUrl },
        PERSPECTIVE_HEADING,
      )
    : null;
  const hasKeyword = draftDetail ? draftDetail.item.targetKeywords.length > 0 : false;

  return (
    <div className="flex flex-col gap-6">
      <StageStrip stages={stages} />

      <div className="grid grid-cols-1 gap-3 min-[640px]:grid-cols-3">
        <Scorecard label="Review time per article" value="–" target="target: under 15 min (not tracked yet)" progress={0} />
        <Scorecard
          label="Keyword coverage"
          value={`${coveragePct}%`}
          target={`${coveredKeywords} of ${totalKeywords} keywords have a live article · target 80%`}
          progress={coveragePct}
          low={coveragePct < 80}
        />
        <Scorecard
          label="Approval rate"
          value={approvalPct === null ? "–" : `${approvalPct}%`}
          target="drafts approved of signals decided"
          progress={approvalPct ?? 0}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 min-[861px]:grid-cols-[5fr_6fr]">
        <Panel
          heading="Signal queue"
          headingRight={
            <Button size="sm" disabled title="Searching for new signals is wired in a later step.">
              Scan now
            </Button>
          }
          hint="Highest relevance first"
        >
          <div>
            <p className="mb-1.5 text-xs text-muted">Keywords, set in the workspace configuration file for now</p>
            <div className="flex flex-wrap gap-1.5">
              {keywords.length === 0 ? (
                <span className="text-sm text-muted">No keywords yet.</span>
              ) : (
                keywords.map((k) => (
                  <Chip key={k.id} removeDisabled>
                    {k.term}
                  </Chip>
                ))
              )}
            </div>
          </div>
          <div className="flex gap-1.5">
            <input
              type="text"
              disabled
              placeholder="Add a keyword"
              aria-label="Add a keyword"
              title="Editing keywords here is wired in a later step."
              className="w-full border border-line bg-bg px-2.5 py-2 text-sm text-ink disabled:cursor-not-allowed disabled:opacity-60"
            />
            <Button disabled title="Editing keywords here is wired in a later step.">
              Add
            </Button>
          </div>

          {reviewRows.length === 0 && ideaRows.length === 0 ? (
            <EmptyState>No signals match these keywords yet.</EmptyState>
          ) : (
            <div className="flex flex-col border-t border-line">
              {reviewRows.map((row) => (
                <SignalRow
                  key={row.id}
                  signal={row}
                  selected={row.id === selectedId}
                  actions={
                    <Link href={`/review/${row.id}`} className="border border-ink px-[10px] py-1 text-xs font-medium hover:bg-bg">
                      Open draft
                    </Link>
                  }
                />
              ))}
              {ideaRows.map((row) => (
                <SignalRow
                  key={row.id}
                  signal={row}
                  actions={
                    <Button size="sm" disabled title="Drafting on demand is wired in a later step.">
                      Draft
                    </Button>
                  }
                />
              ))}
            </div>
          )}

          <div>
            <p className="mb-1.5 text-xs text-muted">Activity</p>
            {activityLog.length === 0 ? (
              <p className="font-mono text-xs text-muted">No activity yet.</p>
            ) : (
              <ul className="flex flex-col gap-1 font-mono text-xs text-muted">
                {activityLog.map((a) => (
                  <li key={a.id}>
                    <b className="text-ink">{shortDate(a.createdAt)}</b> {a.kind}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Panel>

        <Panel
          heading="Review gate"
          headingRight={draftDetail ? <Pill tone="review">awaiting approval</Pill> : undefined}
        >
          {!draftDetail ? (
            <EmptyState>
              {selectedButMissing
                ? "This draft is not available. It may have been removed."
                : "Pick a signal and choose Draft. Nothing reaches the public hub until a person approves it."}
            </EmptyState>
          ) : (
            <div className="flex flex-col gap-4">
              <p className="text-xs text-muted">
                Source:{" "}
                {draftDetail.item.sourceUrl ? (
                  <a href={draftDetail.item.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-accent">
                    {hostnameOf(draftDetail.item.sourceUrl)}
                  </a>
                ) : (
                  "none"
                )}
                . {draftDetail.item.title}
              </p>
              <div>
                <label htmlFor="draft-title" className="mb-1 block text-xs text-muted">
                  Title
                </label>
                <input
                  id="draft-title"
                  defaultValue={draftDetail.item.title}
                  className="w-full border border-line bg-bg px-2.5 py-2 text-sm text-ink"
                />
              </div>
              <div>
                <label htmlFor="draft-body" className="mb-1 block text-xs text-muted">
                  Article (editable)
                </label>
                <textarea
                  id="draft-body"
                  defaultValue={draftDetail.item.body}
                  rows={14}
                  className="min-h-[260px] w-full border border-line bg-bg px-2.5 py-2 text-sm leading-relaxed text-ink"
                />
              </div>
              <ReviewGateActions hasKeyword={hasKeyword} perspectiveFilled={!!depth?.ok} />
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
