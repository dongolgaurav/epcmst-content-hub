// Research route. Searches for the news to look for in the chosen country
// (needs LIVE_SEARCH_ENABLED to be "true"), then builds one draft per article
// read. Drafts are added to the Inbox as they are made. There is no sample
// data: with live search off, it says so. Nothing about the search is logged.
import { NextResponse } from "next/server";
import { saveDraftsForReview } from "@content-hub/core";
import { writePerspectives } from "@/lib/news-agent/perspectives";
import { marketFactsOrNone } from "@/lib/integrations/statcan";
import { enrichDrafts } from "@/lib/news-agent/enrich";
import { getPerspectiveProvider } from "@/lib/perspective-provider";
import { draftFromSource } from "@/lib/news-agent/draft";
import { getDb } from "@/lib/db";
import { getNewsForTopic, type SearchOptions } from "@/lib/news-agent/search";
import { buildSearchQuery } from "@/lib/news-agent/query";
import { findLocation } from "@/lib/news-agent/locations";
import { loadWorkspaceForPicker } from "@/lib/picker-options";
import { getCurrentUser } from "@/lib/session";

// Searching, reading articles and asking the model can take a while.
export const maxDuration = 60;

const MAX_ANGLE_LENGTH = 120;

export async function POST(request: Request) {
  if (!(await getCurrentUser())) return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Send a topic to research." }, { status: 400 });
  }

  const input = (body ?? {}) as { angle?: unknown; location?: unknown };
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
    return NextResponse.json({ error: "Live news search is turned off, so there is nothing to look up." }, { status: 503 });
  }
  if (result.researched.length === 0) {
    return NextResponse.json(
      { error: "No recent news found for that search. Try different words or the other country." },
      { status: 404 },
    );
  }

  const drafts = result.researched.map((item, i) => draftFromSource(topic, item, i));

  // A model writes a first perspective for the reviewer to edit, when one is
  // switched on. Failures leave the perspective empty. The model never approves.
  const loaded = loadWorkspaceForPicker();
  const provider = loaded ? getPerspectiveProvider(loaded.config) : null;
  const model = process.env.OPENROUTER_MODEL ?? "";
  const facts = provider && loaded ? await marketFactsOrNone(loaded.config.marketFigures) : [];
  const [perspectives, enriched] = await Promise.all([
    writePerspectives(drafts, provider, loaded?.config.voice ?? null, facts),
    enrichDrafts(drafts.map((d) => d.topic)),
  ]);

  // Tell the reviewer, in plain words, when a helper did not work. The page
  // carries on without it: the reasons are in the server log.
  const missed = provider ? perspectives.filter((p) => !p).length : 0;
  const notices: string[] = [...enriched.problems];
  if (result.backupUsed) {
    notices.push("Our main news source was not available, so these stories came from a backup source.");
  }
  if (missed > 0) {
    notices.push(
      missed === drafts.length
        ? "The AI could not write a perspective this time. Please write your own before approving."
        : `The AI could not write a perspective for ${missed} of these drafts. Please write your own for those before approving.`,
    );
  }

  // Put the drafts in the Inbox so they are not lost if the page is closed. A
  // failure here does not stop the search: the drafts still come back.
  let saveNote: string | undefined;
  let saved = drafts.map((d, i) => ({ ...d, perspective: perspectives[i] ?? undefined, contentItemId: undefined as string | undefined, savedStatus: undefined as string | undefined }));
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
        origin: "research" as const,
        relatedData: enriched.extras[i].relatedData,
        ...(enriched.extras[i].heroImage ? { heroImage: enriched.extras[i].heroImage ?? undefined } : {}),
      })),
    });
    if (out.ok) {
      saved = drafts.map((d) => {
        const hit = out.items.find((i) => i.sourceUrl === d.source.url);
        return { ...d, perspective: perspectives[drafts.indexOf(d)] ?? undefined, contentItemId: hit?.contentItemId, savedStatus: hit?.status };
      });
    } else {
      saveNote = "These drafts could not be added to your Inbox.";
    }
  } catch {
    saveNote = "These drafts could not be added to your Inbox.";
  }

  return NextResponse.json({ topic, query, regionDropped: result.regionDropped, saveNote, notices, drafts: saved });
}

// search = what to look for; query = the full text shown to the user
type Resolved = { topic: string; search: string; query: string; options: SearchOptions } | { error: string };

// What to look for is free text; the country is one of the two in locations.ts,
// checked here so the browser cannot send its own place names. The words to
// look for also serve as the draft's target keyword.
function resolveSearch(input: { angle?: unknown; location?: unknown }): Resolved {
  const angle = typeof input.angle === "string" ? input.angle.trim() : "";
  if (!angle) return { error: "Say what news to look for." };
  if (angle.length > MAX_ANGLE_LENGTH) return { error: `Keep it under ${MAX_ANGLE_LENGTH} characters.` };

  const location = findLocation(input.location);
  if (!location) return { error: "Choose Canada or USA." };

  return {
    topic: angle,
    search: angle,
    query: buildSearchQuery(angle, location),
    options: { market: location.market, regionTerms: location.terms, regionMatchTerms: location.matchTerms },
  };
}
