// Research route. Searches for the topic (live only when LIVE_SEARCH_ENABLED
// is "true"), then builds one draft per article read with the synthetic
// drafter (plain code, no LLM call). With live search off, it returns the
// 3 clearly labelled SAMPLE drafts instead. Nothing is saved to the
// database yet. Nothing about the topic is logged.
import { NextResponse } from "next/server";
import { draftFromSource } from "@/lib/news-agent/draft";
import { getNewsForTopic } from "@/lib/news-agent/search";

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

  let result;
  try {
    result = await getNewsForTopic(topic);
  } catch {
    return NextResponse.json({ error: "Could not search for news right now. Try again in a moment." }, { status: 502 });
  }

  if (!result.usedLiveSearch) {
    return NextResponse.json({ topic, drafts: buildSampleDrafts(topic) });
  }
  if (result.researched.length === 0) {
    return NextResponse.json({ error: "No recent news found for that topic. Try different wording." }, { status: 404 });
  }

  const drafts = result.researched.map((item, i) => draftFromSource(topic, item, i));
  return NextResponse.json({ topic, drafts });
}

// Three angles so the three sample drafts read differently from each other,
// not as copies with the topic swapped in. Every sentence is generic and
// template-built: no invented statistics, names, quotes or dates-as-fact.
type Angle = {
  sourceName: string;
  sourceSlug: string;
  daysAgo: number;
  headline: (topic: string) => string;
  summary: (topic: string) => string;
  paragraphs: (topic: string) => [string, string, string];
};

const ANGLES: Angle[] = [
  {
    sourceName: "Sample Policy Briefing",
    sourceSlug: "policy-and-regulation",
    daysAgo: 0,
    headline: (topic) => `What new rules around ${topic} could mean for project delivery`,
    summary: (topic) => `How policy and regulation around ${topic} could reshape project planning.`,
    paragraphs: (topic) => [
      `Governments and regulators in several jurisdictions are paying closer attention to ${topic}, with new guidance, consultation papers and reporting expectations under discussion. None of this has settled into a single final rule yet, but the direction of travel is toward more structured oversight than existed even a year or two ago, and project teams are tracking the discussion closely.`,
      `For the industry, the practical effect is less about any one new requirement and more about predictability. A project plan built on today's rules may need revisiting if ${topic} draws tighter reporting duties, longer review periods, or new approval steps partway through delivery, and teams that assume the current rules are final risk being caught off guard.`,
      `What to watch next: whether any proposed change around ${topic} moves from consultation to a binding requirement, and whether a transition period comes with it. Either development would directly affect how soon current plans and budgets need to adapt to the new baseline.`,
    ],
  },
  {
    sourceName: "Sample Technology Digest",
    sourceSlug: "technology-and-innovation",
    daysAgo: 1,
    headline: (topic) => `How technology is changing the response to ${topic}`,
    summary: (topic) => `New tools and workflows are changing how teams plan around ${topic}.`,
    paragraphs: (topic) => [
      `Across the industry, teams are adopting new tools and workflows to track and respond to ${topic} earlier and with more precision than in the past. The shift has been incremental rather than sudden, built up over several budget cycles, but it is steadily changing day-to-day practice on the ground, from how a risk is first flagged to who gets told about it and how quickly.`,
      `This matters because earlier, clearer information changes the cost of getting a plan wrong. A team with better visibility into ${topic} can adjust a schedule, a budget line, or a resourcing plan before a small issue grows into an expensive one, rather than reacting after the fact once options have already narrowed and the cheaper fixes are off the table.`,
      `What to watch next: whether these tools move from a handful of early adopters into standard practice across the industry, and whether that shift changes what clients and regulators expect to see documented in a proposal or a delivery plan going forward, including how a team shows its work.`,
    ],
  },
  {
    sourceName: "Sample Workforce & Supply Wire",
    sourceSlug: "workforce-and-supply-chain",
    daysAgo: 2,
    headline: (topic) => `What ${topic} means for crews and supply chains`,
    summary: (topic) => `The practical effect of ${topic} on staffing and supply chains.`,
    paragraphs: (topic) => [
      `${topic} is also a workforce and supply chain story, not only a planning one. Crew availability, lead times on key materials, and contractor scheduling can all be affected depending on how the underlying situation develops over the coming weeks and months, even on projects with no direct connection to where it started.`,
      `For project teams, the risk is usually less about the headline event itself and more about the knock-on effect that follows it. A disruption upstream can ripple into a tighter local labour market or a longer wait for a key input, often well after the original cause has already passed and attention has moved elsewhere.`,
      `What to watch next: whether the suppliers or labour markets most exposed to ${topic} show early signs of strain, since that is typically the first visible sign of a wider effect reaching project schedules and costs, usually before it shows up in any formal report.`,
    ],
  },
];

function buildSampleDrafts(topic: string) {
  return ANGLES.map((angle, i) => {
    const date = new Date(Date.now() - angle.daysAgo * 86_400_000).toISOString().slice(0, 10);
    return {
      id: `sample-${i + 1}`,
      sample: true as const,
      drafter: "synthetic" as const,
      sourceTextUnavailable: true,
      status: "pending_review" as const,
      topic,
      headline: angle.headline(topic),
      summary: angle.summary(topic),
      paragraphs: angle.paragraphs(topic),
      source: {
        name: angle.sourceName,
        url: `https://example.com/sample/${angle.sourceSlug}`,
        date,
      },
    };
  });
}
