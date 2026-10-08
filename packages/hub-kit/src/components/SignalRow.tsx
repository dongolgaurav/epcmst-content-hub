// One row in the signal queue: meta line, headline with a source link, a
// two-line summary, matched-keyword chips, a status pill and actions.
import type { ReactNode } from "react";
import { Chip } from "./Chip";
import { Pill, type PillTone } from "./Pill";

export type SignalRowData = {
  id: string;
  source: string;
  date: string;
  score?: number;
  headline: string;
  sourceUrl?: string;
  summary: string;
  matchedKeywords: string[];
  status: PillTone;
};

const statusLabel: Record<PillTone, string> = {
  new: "new",
  drafting: "drafting",
  review: "in review",
  published: "published",
  rejected: "rejected",
};

export function SignalRow({
  signal,
  selected,
  actions,
}: {
  signal: SignalRowData;
  selected?: boolean;
  actions?: ReactNode;
}) {
  return (
    <div className={`flex min-w-0 flex-col gap-1.5 border-b border-line py-3 ${selected ? "-mx-4 bg-accent-soft px-4" : ""}`}>
      <div className="flex flex-wrap gap-x-2.5 gap-y-1 font-mono text-[11px] uppercase tracking-[0.04em] text-muted">
        <span>{signal.source}</span>
        <span>{signal.date}</span>
        {typeof signal.score === "number" && <span>relevance {signal.score}</span>}
      </div>
      <div className="font-semibold text-ink">
        {signal.headline}{" "}
        {signal.sourceUrl && (
          <a href={signal.sourceUrl} target="_blank" rel="noopener noreferrer" className="font-mono text-[11px] font-normal text-accent">
            source
          </a>
        )}
      </div>
      <p className="text-sm text-muted">{signal.summary}</p>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {signal.matchedKeywords.map((k) => (
            <Chip key={k}>{k}</Chip>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <Pill tone={signal.status}>{statusLabel[signal.status]}</Pill>
          {actions}
        </div>
      </div>
    </div>
  );
}
