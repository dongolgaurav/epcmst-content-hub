// 3px left border, tinted background. Good for success, warn or bad for errors/notices.
import type { ReactNode } from "react";

type Tone = "good" | "warn" | "bad";

const tones: Record<Tone, string> = {
  good: "border-good bg-good-soft",
  warn: "border-warn bg-warn-soft",
  bad: "border-bad bg-bad-soft",
};

export function Flash({ tone = "good", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <div role="status" className={`border-l-[3px] px-4 py-3 text-sm ${tones[tone]}`}>
      {children}
    </div>
  );
}
