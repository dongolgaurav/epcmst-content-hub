// Research route. Searches for the topic (live only when LIVE_SEARCH_ENABLED
// is "true"), then builds one draft per article read with the synthetic
// drafter (plain code, no LLM call). With live search off, it returns the
// 3 clearly labelled SAMPLE drafts instead, which are never saved. Real drafts
// are added to the Inbox as they are made. Nothing about the topic is logged.
import { NextResponse } from "next/server";
import { saveDraftsForReview, suggestPerspective } from "@content-hub/core";
import { getPerspectiveProvider } from "@/lib/perspective-provider";
import { draftFromSource } from "@/lib/news-agent/draft";
import { getDb } from "@/lib/db";
import { getNewsForTopic, type SearchOptions } from "@/lib/news-agent/search";
import { buildSearchQuery } from "@/lib/news-agent/query";
import { loadWorkspaceForPicker } from "@/lib/picker-options";
import { getCurrentUser } from "@/lib/session";

// Searching, reading articles and asking the model can take a while.
export const maxDuration = 60;

const MAX_TOPIC_LENGTH = 80;
const MAX_ANGLE_LENGTH = 120;

export async function POST(request: Request) {
  if (!(await getCurrentUser())) return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Send a topic to research." }, { status: 400 });
  }

  const input = (body ?? {}) as { topic?: unknown; keyword?: unknown; angle?: unknown; regionId?: unknown };
  const picked = resolveSearch(input);
  if ("error" in picked) {
    return NextResponse.json({ error: picked.error }, { status: 400 });
  }
  const { topic, search, query, options } = picked;

  let result;
  try {
    result = await getNewsForTopic(search, options);
  } catch {
    return NextResponse.json({ error: "Could not search for news right now. Try again in a moment." }, { status: 502 });
  }

  if (!result.usedLiveSearch) {
    return NextResponse.json({ topic, query, drafts: buildSampleDrafts(topic) });
  }
  if (result.researched.length === 0) {
    return NextResponse.json(
      { error: "No recent news found for that search. Try a different angle or region." },
      { status: 404 },
    );
  }

  const drafts = result.researched.map((item, i) => draftFromSource(topic, item, i));

  // A model writes a first perspective for the reviewer to edit, when one is
  // switched on. Failures leave the perspective empty. The model never approves.
  const loaded = loadWorkspaceForPicker();
  const provider = loaded ? getPerspectiveProvider(loaded.config) : null;
  const model = process.env.OPENROUTER_MODEL ?? "";
  const perspectives = await Promise.all(
    drafts.map((d) =>
      provider && loaded && !d.sourceTextUnavailable
        ? suggestPerspective(provider, {
            headline: d.headline,
            summary: d.summary,
            paragraphs: d.paragraphs,
            keyword: d.topic,
            voice: loaded.config.voice,
          })
        : Promise.resolve(null),
    ),
  );

  // Put the drafts in the Inbox so they are not lost if the page is closed. A
  // failure here does not stop the search: the drafts still come back.
  let saveNote: string | undefined;
  let saved = drafts.map((d) => ({ ...d, contentItemId: undefined as string | undefined, savedStatus: undefined as string | undefined }));
  try {
    const out = await saveDraftsForReview(getDb(), {
      workspaceSlug: process.env.WORKSPACE_SLUG ?? "example",
      drafts: drafts.map((d, i) => ({
        topic: d.topic,
        headline: d.headline,
        summary: d.summary,
        paragraphs: d.paragraphs,
        source: d.source,
        ...(perspectives[i] ? { perspective: { text: perspectives[i] as string, draftedBy: model } } : {}),
      })),
    });
    if (out.ok) {
      saved = drafts.map((d) => {
        const hit = out.items.find((i) => i.sourceUrl === d.source.url);
        return { ...d, contentItemId: hit?.contentItemId, savedStatus: hit?.status };
      });
    } else {
      saveNote = "These drafts could not be added to your Inbox.";
    }
  } catch {
    saveNote = "These drafts could not be added to your Inbox.";
  }

  return NextResponse.json({ topic, query, regionDropped: result.regionDropped, saveNote, drafts: saved });
}

// search = what to look for; query = the full text shown to the user
type Resolved = { topic: string; search: string; query: string; options: SearchOptions } | { error: string };

// Two ways in. With an angle, the keyword, angle and region come from the
// picker and are checked against the workspace file here, so the browser
// cannot send its own place names or keywords. Without one, it is the plain
// topic box (used when no workspace file can be read).
function resolveSearch(input: { topic?: unknown; keyword?: unknown; angle?: unknown; regionId?: unknown }): Resolved {
  if (typeof input.angle !== "string") {
    const topic = typeof input.topic === "string" ? input.topic.trim() : "";
    if (!topic) return { error: "Enter a topic." };
    if (topic.length > MAX_TOPIC_LENGTH) return { error: `Keep the topic under ${MAX_TOPIC_LENGTH} characters.` };
    return { topic, search: topic, query: topic, options: {} };
  }

  const loaded = loadWorkspaceForPicker();
  if (!loaded) return { error: "The keyword list is not available right now." };
  const { config } = loaded;

  const keyword = typeof input.keyword === "string" ? input.keyword.trim() : "";
  const known = config.categories.flatMap((c) => c.keywords);
  if (!keyword || !known.includes(keyword)) return { error: "Choose a keyword from the list." };
  const generic = config.reviewFlags.too_generic_to_target_alone.map((k) => k.toLowerCase());
  if (generic.includes(keyword.toLowerCase())) return { error: "That keyword is too general to target on its own. Choose a more specific one." };

  const angle = input.angle.trim();
  if (!angle) return { error: "Choose what to look for." };
  if (angle.length > MAX_ANGLE_LENGTH) return { error: `Keep the search under ${MAX_ANGLE_LENGTH} characters.` };

  let region;
  if (typeof input.regionId === "string" && input.regionId) {
    region = config.searchRegions.find((r) => r.id === input.regionId);
    if (!region) return { error: "Choose a region from the list." };
  }

  return {
    topic: keyword,
    search: angle,
    query: buildSearchQuery(angle, region),
    options: region ? { market: region.market, regionTerms: region.terms } : {},
  };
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
