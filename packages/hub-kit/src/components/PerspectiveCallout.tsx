// The "Our perspective" callout: accent-soft background, 3px accent left border.
import type { ReactNode } from "react";

export function PerspectiveCallout({ heading = "Our perspective", children }: { heading?: string; children: ReactNode }) {
  return (
    <aside className="border-l-[3px] border-accent bg-accent-soft p-5">
      <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-accent">{heading}</p>
      <p className="mt-2 max-w-[68ch] text-base leading-relaxed">{children}</p>
    </aside>
  );
}
