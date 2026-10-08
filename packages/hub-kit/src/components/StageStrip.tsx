// The pipeline strip: four equal cells in one bordered row, 2x2 below 861px.
// Border placement is hand-computed for exactly four cells (see the comment below).
export type Stage = { label: string; value: number | string; caption: string; gate?: boolean };

// Index 0: right+bottom border, bottom border drops at the wide breakpoint.
// Index 1: bottom border on mobile, right border only at the wide breakpoint.
// Index 2: right border always (second row, first column).
// Index 3: no border (last cell, both layouts).
const cellBorder = [
  "border-r border-b min-[861px]:border-b-0",
  "border-b min-[861px]:border-b-0 min-[861px]:border-r",
  "border-r",
  "",
];

export function StageStrip({ stages }: { stages: [Stage, Stage, Stage, Stage] }) {
  return (
    <div role="group" aria-label="Pipeline" className="grid grid-cols-2 border border-line bg-surface min-[861px]:grid-cols-4">
      {stages.map((stage, i) => (
        <div
          key={stage.label}
          className={`flex min-w-0 flex-col gap-0.5 border-line p-4 ${cellBorder[i]} ${stage.gate ? "bg-accent-soft" : ""}`}
        >
          <span className={`font-mono text-[11px] uppercase tracking-[0.06em] ${stage.gate ? "text-accent" : "text-muted"}`}>
            {stage.label}
          </span>
          <span className="font-display text-[34px] font-semibold leading-none tabular-nums">{stage.value}</span>
          <span className="text-xs text-muted">{stage.caption}</span>
        </div>
      ))}
    </div>
  );
}
