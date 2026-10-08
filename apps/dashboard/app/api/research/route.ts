// Step B1 only: returns 3 clearly labelled SAMPLE drafts so the research
// screen can be tested end to end before real search and drafting exist
// (jobs B2 and B3). No search runs here, no LLM is called, and nothing is
// saved to the database yet. Nothing about the topic is logged.
import { NextResponse } from "next/server";

const MAX_TOPIC_LENGTH = 80;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Send a topic to research." }, { status: 400 });
  }

  const rawTopic = (body as { topic?: unknown } | null)?.topic;
  const topic = typeof rawTopic === "string" ? rawTopic.trim() : "";

  if (!topic) {
    return NextResponse.json({ error: "Enter a topic." }, { status: 400 });
  }
  if (topic.length > MAX_TOPIC_LENGTH) {
    return NextResponse.json({ error: `Keep the topic under ${MAX_TOPIC_LENGTH} characters.` }, { status: 400 });
  }

  return NextResponse.json({ topic, drafts: buildSampleDrafts(topic) });
}

function buildSampleDrafts(topic: string) {
  const today = new Date().toISOString().slice(0, 10);
  return [1, 2, 3].map((n) => ({
    id: `sample-${n}`,
    sample: true,
    title: `Sample headline ${n} about ${topic}`,
    body: [
      `(SAMPLE DRAFT ${n} — not a real article, not based on a real source.)`,
      `This stands in for a short, neutral article about "${topic}". Real search and drafting (jobs B2 and B3) will write this only from what a real source actually says, with no invented facts, names or quotes.`,
    ].join("\n\n"),
    source: { name: `Sample Source ${n}`, url: `https://example.com/sample-${n}`, date: today },
  }));
}
