// One KPI: a label, a big number, a mono target line, and a thin progress bar.
export function Scorecard({
  label,
  value,
  target,
  progress,
  low,
}: {
  label: string;
  value: string;
  target: string;
  progress: number;
  low?: boolean;
}) {
  const width = Math.max(0, Math.min(100, progress));
  return (
    <div className="flex min-w-0 flex-col gap-1 border border-line bg-surface p-4">
      <span className="text-xs text-muted">{label}</span>
      <span className="font-display text-[28px] font-semibold leading-none tabular-nums">{value}</span>
      <span className="font-mono text-[11px] text-muted">{target}</span>
      <div className="mt-1 h-1.5 bg-line">
        <div className={`h-full ${low ? "bg-warn" : "bg-good"}`} style={{ width: `${width}%` }} />
      </div>
    </div>
  );
}
