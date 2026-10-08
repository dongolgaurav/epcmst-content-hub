// The approval checklist box. Purely presentational: the caller owns the
// checked state and decides when Approve becomes enabled. A "locked" item
// reflects an automatic check (for example the depth check) and cannot be
// toggled by hand.
export type ChecklistItem = { id: string; label: string; locked?: boolean };

export function ReviewChecklist({
  items,
  checked,
  onToggle,
}: {
  items: ChecklistItem[];
  checked: Record<string, boolean>;
  onToggle?: (id: string) => void;
}) {
  return (
    <div role="group" aria-label="Approval checklist" className="flex flex-col gap-1.5 border border-line bg-bg p-3">
      <p className="text-xs text-muted">All items must be ticked before you can approve.</p>
      {items.map((item) => (
        <label key={item.id} className={`flex items-start gap-2 text-sm ${item.locked ? "opacity-70" : ""}`}>
          <input
            type="checkbox"
            checked={!!checked[item.id]}
            disabled={item.locked}
            onChange={() => onToggle?.(item.id)}
            className="mt-0.5 accent-accent"
          />
          <span>{item.label}</span>
        </label>
      ))}
    </div>
  );
}
