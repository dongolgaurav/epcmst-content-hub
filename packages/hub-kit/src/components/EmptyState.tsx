import type { ReactNode } from "react";

export function EmptyState({ children }: { children: ReactNode }) {
  return <div className="border border-dashed border-line px-4 py-7 text-center text-muted">{children}</div>;
}
