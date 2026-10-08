// Mono keyword chip with an optional remove button.
export function Chip({
  children,
  onRemove,
  removeDisabled,
}: {
  children: string;
  onRemove?: () => void;
  removeDisabled?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-1 border border-line bg-bg py-[2px] pl-[10px] pr-1 font-mono text-xs text-ink">
      {children}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          disabled={removeDisabled}
          aria-label={`Remove ${children}`}
          className="px-1.5 text-sm leading-none text-muted disabled:cursor-not-allowed disabled:opacity-40"
        >
          ×
        </button>
      )}
    </span>
  );
}
