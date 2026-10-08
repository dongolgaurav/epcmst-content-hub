// Mono, uppercase, 1px border in the status colour, tinted soft background
// (except "new", which has no tint).
import type { ReactNode } from "react";

export type PillTone = "new" | "drafting" | "review" | "published" | "rejected";

const tones: Record<PillTone, string> = {
  new: "border-muted text-muted",
  drafting: "border-accent bg-accent-soft text-accent",
  review: "border-warn bg-warn-soft text-warn",
  published: "border-good bg-good-soft text-good",
  rejected: "border-bad bg-bad-soft text-bad",
};

export function Pill({ tone = "new", children }: { tone?: PillTone; children: ReactNode }) {
  return (
    <span className={`inline-block border px-2 py-[1px] font-mono text-[11px] uppercase tracking-[0.04em] ${tones[tone]}`}>
      {children}
    </span>
  );
}
