"use client";

// The research form: one topic box, a button, a run status, and the
// resulting drafts. Step B1 only talks to the sample /api/research route.
import { useState, type FormEvent } from "react";
import { Button } from "./Button";
import { Panel } from "./Panel";

const MAX_TOPIC_LENGTH = 80;

type Draft = {
  id: string;
  sample: boolean;
  title: string;
  body: string;
  source: { name: string; url: string; date: string };
};

type Status = "idle" | "running" | "done" | "error";

export function ResearchForm() {
  const [topic, setTopic] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Draft[]>([]);

  async function runResearch(event: FormEvent) {
    event.preventDefault();
    const trimmed = topic.trim();

    if (!trimmed) {
      setStatus("error");
      setError("Enter a topic.");
      return;
    }
    if (trimmed.length > MAX_TOPIC_LENGTH) {
      setStatus("error");
      setError(`Keep it under ${MAX_TOPIC_LENGTH} characters.`);
      return;
    }

    setStatus("running");
    setError(null);
    setDrafts([]);

    try {
      const res = await fetch("/api/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setError(typeof data.error === "string" ? data.error : "Something went wrong.");
        return;
      }
      setDrafts(data.drafts);
      setStatus("done");
    } catch {
      setStatus("error");
      setError("Could not reach the research service. Try again.");
    }
  }

  return (
    <div className="space-y-6">
      <Panel>
        <form onSubmit={runResearch} className="space-y-4">
          <div>
            <label htmlFor="topic" className="mb-2 block text-sm font-bold text-charcoal">
              Industry or topic
            </label>
            <input
              id="topic"
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              maxLength={MAX_TOPIC_LENGTH}
              placeholder="For example: wildfire season"
              className="w-full rounded-button border border-charcoal/15 bg-surface-white px-4 py-2.5 text-sm text-charcoal focus:border-primary focus:outline-none"
            />
            <p className="mt-1 text-xs text-charcoal/60">
              {topic.length}/{MAX_TOPIC_LENGTH} characters
            </p>
          </div>
          <Button type="submit" disabled={status === "running"}>
            {status === "running" ? "Researching…" : "Research"}
          </Button>
        </form>

        {status === "running" && (
          <p className="mt-4 text-sm text-charcoal/70" role="status">
            Searching, reading and drafting… (this step uses sample data only)
          </p>
        )}
        {status === "error" && error && (
          <p role="alert" className="mt-4 rounded-button border border-tan-accent bg-surface-light p-3 text-sm text-charcoal">
            {error}
          </p>
        )}
        {status === "done" && (
          <p className="mt-4 text-sm font-bold text-primary" role="status">
            Done. {drafts.length} sample draft{drafts.length === 1 ? "" : "s"} below.
          </p>
        )}
      </Panel>

      {drafts.map((draft) => (
        <Panel key={draft.id}>
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-lg font-bold text-charcoal">{draft.title}</h3>
            {draft.sample && (
              <span className="shrink-0 rounded-button bg-tan-accent px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-surface-white">
                Sample
              </span>
            )}
          </div>
          <p className="mt-2 whitespace-pre-line text-sm text-charcoal/80">{draft.body}</p>
          <p className="mt-3 text-xs text-charcoal/60">
            Source: {draft.source.name} · {draft.source.date} ·{" "}
            <a href={draft.source.url} className="text-primary hover:underline">
              {draft.source.url}
            </a>
          </p>
        </Panel>
      ))}
    </div>
  );
}
