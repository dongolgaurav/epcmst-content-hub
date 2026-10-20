// Records Approve / Reject (Edit is part of Approve: the screen sends the
// edited text). The check that a draft is deep enough to approve happens here
// on the server, not in the browser. Sign-in is switched off for now, so every
// decision is attributed to one fixed owner user.
import { NextResponse } from "next/server";
import { recordReviewDecision, type DraftToDecide } from "@content-hub/core";
import { getDb } from "@/lib/db";

// Stands in for the signed-in user until sign-in is restored.
const OWNER_AUTH_ID = "00000000-0000-0000-0000-000000000001";

const LIMITS = { headline: 200, summary: 400, paragraph: 2_000, paragraphs: 6, perspective: 1_000, take: 200, reason: 500 };

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Could not read that request." }, { status: 400 });
  }

  const parsed = parse(body);
  if (typeof parsed === "string") return NextResponse.json({ error: parsed }, { status: 400 });

  try {
    const result = await recordReviewDecision(getDb(), {
      workspaceSlug: process.env.WORKSPACE_SLUG ?? "example",
      owner: { authUserId: OWNER_AUTH_ID, email: process.env.ALLOWED_EMAIL ?? "owner@local" },
      decision: parsed.decision,
      draft: parsed.draft,
      take: parsed.take,
      reason: parsed.reason,
    });
    if (!result.ok) return NextResponse.json({ error: result.problems.join(" ") }, { status: 422 });
    return NextResponse.json({ status: result.status, contentItemId: result.contentItemId });
  } catch {
    return NextResponse.json({ error: "Could not save your decision. Nothing was changed. Try again." }, { status: 500 });
  }
}

type Parsed = { decision: "approved" | "rejected"; draft: DraftToDecide; take?: string; reason?: string };

function parse(body: unknown): Parsed | string {
  const b = (body ?? {}) as Record<string, unknown>;
  if (b.decision !== "approved" && b.decision !== "rejected") return "Choose approve or reject.";
  const d = (b.draft ?? {}) as Record<string, unknown>;
  const src = (d.source ?? {}) as Record<string, unknown>;

  const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const headline = text(d.headline, LIMITS.headline);
  if (!headline) return "The draft needs a headline.";

  const url = text(src.url, 2_000);
  if (!/^https?:\/\//.test(url)) return "The draft needs a source link.";
  if (url.startsWith("https://example.com/sample")) return "Sample drafts cannot be saved.";
  const paragraphs = Array.isArray(d.paragraphs)
    ? d.paragraphs.slice(0, LIMITS.paragraphs).map((p) => text(p, LIMITS.paragraph)).filter(Boolean)
    : [];
  if (paragraphs.length === 0) return "The draft needs some text.";

  return {
    decision: b.decision,
    take: text(b.take, LIMITS.take) || undefined,
    reason: text(b.reason, LIMITS.reason) || undefined,
    draft: {
      topic: text(d.topic, 80),
      headline,
      summary: text(d.summary, LIMITS.summary),
      paragraphs,
      perspective: text(d.perspective, LIMITS.perspective),
      source: { name: text(src.name, 200), url, date: text(src.date, 40) },
    },
  };
}
