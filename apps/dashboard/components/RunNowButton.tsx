"use client";

// Starts the automatic news run straight away and says what it did. The same
// run happens by itself each morning.
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "./Button";

type Summary = { found: number; alreadySaved: number; picked: number; drafted: number; problems: string[] };

export function RunNowButton({ fullWidth = false }: { fullWidth?: boolean }) {
  const router = useRouter();
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function run() {
    setRunning(true);
    setMessage(null);
    try {
      const res = await fetch("/api/auto-run", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setMessage(typeof data.error === "string" ? data.error : "The automatic search could not run.");
        return;
      }
      const s = data as Summary;
      const parts = [
        s.drafted === 1 ? "1 new draft added." : `${s.drafted} new drafts added.`,
        `${s.found} stories found, ${s.alreadySaved} already in your Inbox or published.`,
      ];
      if (s.drafted === 0 && s.problems.length === 0) parts.push("None were relevant enough to draft.");
      setMessage([...parts, ...s.problems].join(" "));
      router.refresh();
    } catch {
      setMessage("Could not reach the server. Try again.");
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className={`flex flex-col gap-2 ${fullWidth ? "items-stretch" : "items-start md:items-end"}`}>
      <Button variant="secondary" onClick={run} disabled={running} className={fullWidth ? "w-full" : ""}>
        {running ? "Searching…" : "Run now"}
      </Button>
      {running && <p className="text-xs text-charcoal/70" role="status">Searching your topics. This can take a couple of minutes.</p>}
      {message && <p className={`max-w-md text-xs text-charcoal ${fullWidth ? "" : "md:text-right"}`} role="status">{message}</p>}
    </div>
  );
}
