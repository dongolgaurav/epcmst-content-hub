"use client";

// "Check spelling and grammar" for the Review page. Reads the title and body as
// they are in the editor right now, so unsaved edits are checked too.
import { useState } from "react";
import { Button } from "./Button";

type Issue = { message: string; excerpt: string; problem: string; suggestions: string[] };

export function WritingCheck() {
  const [checking, setChecking] = useState(false);
  const [issues, setIssues] = useState<Issue[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function check() {
    const title = (document.getElementById("draft-title") as HTMLInputElement | null)?.value ?? "";
    const body = (document.getElementById("draft-body") as HTMLTextAreaElement | null)?.value ?? "";
    // The section heading is markup, not prose: leave it out of the check.
    const text = `${title}\n\n${body.replace(/^##\s.*$/gm, "")}`;
    setChecking(true);
    setError(null);
    setIssues(null);
    try {
      const res = await fetch("/api/check-writing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      if (!res.ok) setError(typeof data.error === "string" ? data.error : "The check could not run.");
      else setIssues(data.issues as Issue[]);
    } catch {
      setError("Could not reach the server. Try again.");
    } finally {
      setChecking(false);
    }
  }

  return (
    <div>
      <Button type="button" variant="secondary" onClick={check} disabled={checking}>
        {checking ? "Checking…" : "Check spelling and grammar"}
      </Button>
      {error && <p role="alert" className="mt-3 text-sm text-charcoal">{error}</p>}
      {issues && issues.length === 0 && <p role="status" className="mt-3 text-sm text-charcoal">No spelling or grammar problems found.</p>}
      {issues && issues.length > 0 && (
        <ul className="mt-3 space-y-3 text-sm" role="status">
          {issues.map((i, n) => (
            <li key={n} className="border-l-2 border-tan-accent pl-3">
              <p className="text-charcoal">{i.message}</p>
              <p className="mt-1 text-charcoal/70">
                “{i.problem}”{i.suggestions.length > 0 && <> → {i.suggestions.map((s) => `“${s}”`).join(" or ")}</>}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
