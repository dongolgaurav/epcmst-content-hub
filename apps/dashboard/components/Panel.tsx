// White card with a 3px blue top border and a hairline edge.
import type { ReactNode } from "react";

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-card border border-charcoal/15 border-t-[3px] border-t-primary bg-surface-white p-6 shadow-sm ${className}`}>
      {children}
    </div>
  );
}
