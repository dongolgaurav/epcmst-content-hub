// A bordered surface with an optional heading row and body content below.
import type { ReactNode } from "react";

export function Panel({
  heading,
  headingRight,
  hint,
  className = "",
  children,
}: {
  heading?: ReactNode;
  headingRight?: ReactNode;
  hint?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`flex min-w-0 flex-col gap-3 border border-line bg-surface p-4 ${className}`}>
      {(heading || headingRight) && (
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          {heading && (
            <h2 className="font-display text-[22px] font-semibold uppercase tracking-[0.06em]">{heading}</h2>
          )}
          {headingRight}
        </div>
      )}
      {hint && <p className="text-xs text-muted">{hint}</p>}
      {children}
    </div>
  );
}
