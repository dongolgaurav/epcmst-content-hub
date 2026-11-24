// The automatic news run. Once a day (or when someone presses "Run now") it:
//   1. searches each topic in the workspace settings for recent news
//   2. drops stories that already have an article
//   3. asks the model to score each remaining story for relevance
//   4. lets plain code pick the best few (threshold and daily limit from settings)
//   5. drafts each pick, with an AI perspective, and saves it to the Inbox
//   6. records what happened, so the My decisions page can show it
// A person still reviews, edits, approves and publishes every draft.
import {
  findSavedSourceUrls,
  getWorkspaceBySlug,
  listRecentActivity,
  pickStoriesToDraft,
  recordActivity,
  saveDraftsForReview,
  scoreRelevance,
  type Relevance,
} from "@content-hub/core";
import { getDb } from "@/lib/db";
import { loadWorkspaceForPicker } from "@/lib/picker-options";
import { getPerspectiveProvider } from "@/lib/perspective-provider";
import { draftFromSource } from "./draft";
import { findLocation } from "./locations";
import { writePerspectives } from "./perspectives";
import { marketFactsOrNone } from "@/lib/integrations/statcan";
import { enrichDrafts } from "./enrich";
import { getNewsForTopic, type ResearchedItem } from "./search";

export const AUTO_RUN_KIND = "auto_news_run";
const STAGGER_MS = 700; // between relevance requests, so the model service is not hit all at once

export type AutoRunSummary = {
  ok: boolean;
  trigger: "schedule" | "button";
  freshness: "day" | "week";
  topics: number;
  found: number;
  alreadySaved: number;
  scored: number;
  picked: number;
  drafted: number;
  perspectives: number;
  problems: string[]; // plain words, safe to show; details are in the server log
};

export async function runAutomaticSearch(trigger: "schedule" | "button"): Promise<AutoRunSummary> {
  const summary: AutoRunSummary = {
    ok: false,
    trigger,
    freshness: "day",
    topics: 0,
    found: 0,
    alreadySaved: 0,
    scored: 0,
    picked: 0,
    drafted: 0,
    perspectives: 0,
    problems: [],
  };

  const loaded = loadWorkspaceForPicker();
  if (!loaded) return { ...summary, problems: ["The workspace settings could not be read."] };
  const { config } = loaded;
  const topics = config.autoSearch.topics;
  summary.topics = topics.length;
  if (topics.length === 0) return { ...summary, problems: ["No topics are set for the automatic search."] };
  if (process.env.LIVE_SEARCH_ENABLED !== "true") return { ...summary, problems: ["Live news search is turned off."] };

  const db = getDb();
  const ws = await getWorkspaceBySlug(db, process.env.WORKSPACE_SLUG ?? "example");
  if (!ws) return { ...summary, problems: ["This workspace is not set up yet."] };

  // The first run, or the first after a gap of more than two days, looks back a
  // week so nothing is missed. Otherwise it looks at the past day only.
  const [last] = await listRecentActivity(db, ws.id, AUTO_RUN_KIND, 1);
  const recent = last && Date.now() - new Date(last.createdAt).getTime() < 2 * 86_400_000;
  summary.freshness = recent ? "day" : "week";

  const location = findLocation(config.autoSearch.location) ?? findLocation("canada")!;

  // 1. Search each topic, one after another (news services limit how fast you can ask).
  const candidates: { topic: string; item: ResearchedItem }[] = [];
  for (const topic of topics) {
    try {
      const result = await getNewsForTopic(topic, {
        market: location.market,
        regionTerms: location.terms,
        // The automatic run only keeps stories that name a place in the
        // country. The Research page only lists them first.
        regionMatchTerms: location.matchTerms,
        regionMode: "strict",
        freshness: summary.freshness,
      });
      for (const item of result.researched) candidates.push({ topic, item });
    } catch (error) {
      console.warn("Automatic run: a topic search failed:", error instanceof Error ? error.message : "unknown error");
      summary.problems.push("One topic could not be searched.");
    }
  }

  // The same story can turn up under two topics: keep the first.
  const unique = [...new Map(candidates.map((c) => [c.item.link, c])).values()];
  summary.found = unique.length;

  // 2. Skip stories that already have an article, in any state.
  const saved = await findSavedSourceUrls(db, ws.id, unique.map((c) => c.item.link));
  const fresh = unique.filter((c) => !saved.has(c.item.link));
  summary.alreadySaved = unique.length - fresh.length;

  // 3. Score each new story. Without a model switched on, nothing can be scored,
  // and so nothing is picked: the run says so instead of guessing.
  const provider = getPerspectiveProvider(config);
  if (!provider && fresh.length > 0) summary.problems.push("The AI is not switched on, so stories could not be scored.");
  const scored: { topic: string; item: ResearchedItem; relevance: Relevance | null }[] = await Promise.all(
    fresh.map((c, i) =>
      provider
        ? new Promise((r) => setTimeout(r, i * STAGGER_MS)).then(async () => ({
            ...c,
            relevance: await scoreRelevance(provider, {
              headline: c.item.title,
              snippet: c.item.snippet || c.item.articleText.slice(0, 400),
              topic: c.topic,
              location: location.label,
              voice: config.voice,
            }),
          }))
        : Promise.resolve({ ...c, relevance: null }),
    ),
  );
  summary.scored = scored.filter((s) => s.relevance !== null).length;
  if (provider && summary.scored < fresh.length) summary.problems.push("The AI could not score every story.");

  // 4. Plain code picks the winners.
  const picks = pickStoriesToDraft(scored, { threshold: config.relevanceThreshold, limit: config.autoDraftCount });
  summary.picked = picks.length;

  // 5. Draft each pick, with a perspective, and save it.
  if (picks.length > 0) {
    const drafts = picks.map((p, i) => draftFromSource(p.topic, p.item, i));
    const facts = provider ? await marketFactsOrNone(config.marketFigures) : [];
    const [perspectives, enriched] = await Promise.all([
      writePerspectives(drafts, provider, config.voice, facts),
      enrichDrafts(drafts.map((d) => d.topic)),
    ]);
    summary.problems.push(...enriched.problems);
    summary.perspectives = perspectives.filter(Boolean).length;
    if (provider && summary.perspectives < drafts.length) summary.problems.push("The AI could not write every perspective.");
    const model = process.env.OPENROUTER_MODEL ?? "";
    try {
      const out = await saveDraftsForReview(db, {
        workspaceSlug: ws.slug,
        drafts: drafts.map((d, i) => ({
          topic: d.topic,
          headline: d.headline,
          summary: d.summary,
          paragraphs: d.paragraphs,
          source: d.source,
          ...(perspectives[i] ? { perspective: { text: perspectives[i] as string, draftedBy: model } } : {}),
          ...(picks[i].relevance ? { relevance: picks[i].relevance as Relevance } : {}),
          origin: "automatic" as const,
          relatedData: enriched.extras[i].relatedData,
          ...(enriched.extras[i].heroImage ? { heroImage: enriched.extras[i].heroImage ?? undefined } : {}),
        })),
      });
      summary.drafted = out.ok ? out.items.filter((x) => x.created).length : 0;
      if (!out.ok) summary.problems.push("The drafts could not be saved.");
    } catch (error) {
      console.warn("Automatic run: saving failed:", error instanceof Error ? error.message : "unknown error");
      summary.problems.push("The drafts could not be saved.");
    }
  }

  summary.ok = summary.problems.length === 0;
  console.info(
    `Automatic run (${trigger}, past ${summary.freshness}): ${summary.found} found, ${summary.alreadySaved} already saved, ` +
      `${summary.scored} scored, ${summary.picked} picked, ${summary.drafted} drafted, ${summary.perspectives} perspectives.`,
  );

  // 6. Leave a record for the My decisions page. A failure here does not undo the run.
  try {
    await recordActivity(db, { workspaceId: ws.id, kind: AUTO_RUN_KIND, detail: { ...summary } });
  } catch (error) {
    console.warn("Automatic run: could not record the run:", error instanceof Error ? error.message : "unknown error");
  }
  return summary;
}
