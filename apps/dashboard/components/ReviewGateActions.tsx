"use client";

// Owns the checklist state and decides when Approve and publish is enabled.
// Approve, save, redraft and reject are not wired to the database yet (that is
// the vertical slice step) — clicking any of them only shows a note, and
// nothing changes.
import { useState } from "react";
import { Button } from "@content-hub/hub-kit/components/Button";
import { Flash } from "@content-hub/hub-kit/components/Flash";
import { ReviewChecklist, type ChecklistItem } from "@content-hub/hub-kit/components/ReviewChecklist";

const MANUAL_CHECKS: ChecklistItem[] = [
  { id: "traces", label: "Every claim traces to the cited source" },
  { id: "figures", label: "No figures or names that the source does not contain" },
  { id: "tone", label: "Tone is professional and neutral" },
  { id: "confidential", label: "Nothing confidential about a client or project" },
];

export function ReviewGateActions({ hasKeyword, perspectiveFilled }: { hasKeyword: boolean; perspectiveFilled: boolean }) {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [note, setNote] = useState<string | null>(null);

  const manualOk = MANUAL_CHECKS.every((c) => checked[c.id]);
  const canApprove = manualOk && hasKeyword && perspectiveFilled;

  const items: ChecklistItem[] = [
    ...MANUAL_CHECKS,
    { id: "_keyword", label: "Has at least one target keyword", locked: true },
    { id: "_perspective", label: "Perspective section is filled in", locked: true },
  ];
  const fullChecked = { ...checked, _keyword: hasKeyword, _perspective: perspectiveFilled };

  function toggle(id: string) {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function stub(action: string) {
    setNote(`${action} is wired in a later step. Nothing changed.`);
  }

  return (
    <div className="flex flex-col gap-4">
      <ReviewChecklist items={items} checked={fullChecked} onToggle={toggle} />
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="good" disabled={!canApprove} onClick={() => stub("Approving")}>
          Approve and publish
        </Button>
        <Button onClick={() => stub("Saving edits")}>Save edits</Button>
        <Button onClick={() => stub("Redrafting")}>Redraft</Button>
        <Button onClick={() => stub("Rejecting")}>Reject</Button>
      </div>
      {note && <Flash tone="warn">{note}</Flash>}
    </div>
  );
}
