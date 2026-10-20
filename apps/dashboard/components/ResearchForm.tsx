"use client";

// The research form: one topic box, a button, a run status, and the
// resulting drafts from /api/research.
import { useState, type FormEvent } from "react";
import { Button } from "./Button";
import { Panel } from "./Panel";

const MAX_TOPIC_LENGTH = 80;

type Draft = {
  id: string;
  sample: boolean;
  status: "pending_review";
  topic: string;
  headline: string;
  summary: string;
  paragraphs: string[];
  sourceTextUnavailable: boolean;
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
            Searching, reading and drafting…
          </p>
        )}
        {status === "error" && error && (
          <p role="alert" className="mt-4 rounded-button border border-tan-accent bg-surface-light p-3 text-sm text-charcoal">
            {error}
          </p>
        )}
        {status === "done" && (
          <p className="mt-4 text-sm font-bold text-primary" role="status">
            Done. {drafts.length} {drafts[0]?.sample ? "sample " : ""}draft{drafts.length === 1 ? "" : "s"} below.
          </p>
        )}
      </Panel>

      {drafts.map((draft) => (
        <DraftArticle key={draft.id} draft={draft} />
      ))}
    </div>
  );
}

type Decision = "idle" | "saving" | "approved" | "rejected";

function DraftArticle({ draft }: { draft: Draft }) {
  const [editing, setEditing] = useState(false);
  const [headline, setHeadline] = useState(draft.headline);
  const [summary, setSummary] = useState(draft.summary);
  const [paragraphs, setParagraphs] = useState(draft.paragraphs);
  const [perspective, setPerspective] = useState("");
  const [take, setTake] = useState("");
  const [decision, setDecision] = useState<Decision>("idle");
  const [message, setMessage] = useState<string | null>(null);

  const decided = decision === "approved" || decision === "rejected";
  const locked = draft.sample || decision === "saving" || decided;
  const fieldClass =
    "w-full rounded-button border border-charcoal/15 bg-surface-white px-3 py-2 text-sm text-charcoal focus:border-primary focus:outline-none";

  async function decide(choice: "approved" | "rejected") {
    setDecision("saving");
    setMessage(null);
    try {
      const res = await fetch("/api/research/decision", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          decision: choice,
          take,
          draft: { topic: draft.topic, headline, summary, paragraphs, perspective, source: draft.source },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setDecision("idle");
        setMessage(typeof data.error === "string" ? data.error : "Something went wrong.");
        return;
      }
      setEditing(false);
      setDecision(choice);
    } catch {
      setDecision("idle");
      setMessage("Could not reach the server. Nothing was changed. Try again.");
    }
  }

  return (
    <Panel>
      <article className="space-y-4">
        {/* 1. Status pills */}
        <div className="flex flex-wrap gap-2">
          <span className="rounded-button bg-tan-accent px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-surface-white">
            {draft.sample ? "Sample" : "Auto-drafted from source"}
          </span>
          {draft.sourceTextUnavailable && !draft.sample && (
            <span className="rounded-button bg-charcoal/70 px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-surface-white">
              Source text unavailable
            </span>
          )}
          <span className="rounded-button bg-slate-navy px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-surface-white">
            {decision === "approved" ? "Approved" : decision === "rejected" ? "Rejected" : "Pending review"}
          </span>
        </div>

        {/* 2. Mono meta line */}
        <p className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-xs uppercase tracking-wide text-charcoal/60">
          <span>{draft.topic}</span>
          <span aria-hidden="true">·</span>
          <span>{draft.source.name}</span>
          <span aria-hidden="true">·</span>
          <span>{draft.source.date}</span>
        </p>

        {editing ? (
          <div className="space-y-3">
            <label className="block text-xs font-bold uppercase tracking-widest text-charcoal/70">
              Headline
              <input value={headline} onChange={(e) => setHeadline(e.target.value)} maxLength={200} className={`mt-1 ${fieldClass}`} />
            </label>
            <label className="block text-xs font-bold uppercase tracking-widest text-charcoal/70">
              Summary
              <input value={summary} onChange={(e) => setSummary(e.target.value)} maxLength={400} className={`mt-1 ${fieldClass}`} />
            </label>
            {paragraphs.map((p, i) => (
              <label key={i} className="block text-xs font-bold uppercase tracking-widest text-charcoal/70">
                Paragraph {i + 1}
                <textarea
                  value={p}
                  rows={4}
                  maxLength={2000}
                  onChange={(e) => setParagraphs(paragraphs.map((x, j) => (j === i ? e.target.value : x)))}
                  className={`mt-1 ${fieldClass}`}
                />
              </label>
            ))}
          </div>
        ) : (
          <>
            {/* 3. Headline */}
            <h3 className="text-2xl font-bold leading-tight tracking-heading text-charcoal md:text-3xl">{headline}</h3>
            {/* 4. One-line summary */}
            <p className="text-sm font-semibold text-charcoal/80">{summary}</p>
            {/* 5. Body */}
            <div className="max-w-[68ch] space-y-3 text-sm leading-relaxed text-charcoal/80">
              {paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </>
        )}

        {/* 6. Our perspective: required before approving */}
        {!draft.sample && (
          <label className="block text-xs font-bold uppercase tracking-widest text-charcoal/70">
            Our perspective (needed to approve, at least 40 characters)
            <textarea
              value={perspective}
              onChange={(e) => setPerspective(e.target.value)}
              rows={3}
              maxLength={1000}
              disabled={locked}
              placeholder="What this means for our readers, in your words."
              className={`mt-1 ${fieldClass}`}
            />
          </label>
        )}

        {/* 7. Source line */}
        <p className="text-xs text-charcoal/60">
          Source:{" "}
          <a href={draft.source.url} className="text-primary hover:underline">
            {draft.sample ? "Sample source" : draft.source.name}
          </a>
        </p>

        {/* 8. Review note and actions */}
        <div className="space-y-3 border-t border-charcoal/10 pt-4">
          <p className="text-xs text-charcoal/60">AI-drafted. A person must review and approve before this is published.</p>
          {!draft.sample && !locked && (
            <input
              value={take}
              onChange={(e) => setTake(e.target.value)}
              maxLength={200}
              placeholder="Your take (optional, one line)"
              aria-label="Your take (optional)"
              className={fieldClass}
            />
          )}
          {message && (
            <p role="alert" className="rounded-button border border-tan-accent bg-surface-light p-3 text-sm text-charcoal">
              {message}
            </p>
          )}
          {decision === "approved" && (
            <p role="status" className="text-sm font-bold text-primary">Approved and saved. It is ready to publish.</p>
          )}
          {decision === "rejected" && (
            <p role="status" className="text-sm font-bold text-charcoal">Rejected and saved.</p>
          )}
          <div className="flex flex-wrap gap-3">
            <Button disabled={locked} onClick={() => decide("approved")} title={draft.sample ? "Sample drafts cannot be saved" : undefined}>
              {decision === "saving" ? "Saving…" : "Approve"}
            </Button>
            <Button variant="secondary" disabled={locked} onClick={() => setEditing((v) => !v)}>
              {editing ? "Done editing" : "Edit"}
            </Button>
            <Button variant="secondary" disabled={locked} onClick={() => decide("rejected")}>
              Reject
            </Button>
          </div>
        </div>
      </article>
    </Panel>
  );
}
