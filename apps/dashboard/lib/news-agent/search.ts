// Finds recent news on a topic, then reads the top articles' text.
// No API key needed: both sources are public RSS feeds. Kept in one file,
// behind one function, so the source can be swapped later (see
// docs/decisions.md, O-02) without touching the rest of the agent.
//
// LIVE_SEARCH_ENABLED gates all of this. When it is not exactly "true",
// getNewsForTopic returns 3 clearly labelled sample items instead, so the
// rest of the agent can be built and demoed without a live search. Default
// is false (sample data).

import { buildSearchQuery, filterByRegion, type RegionMode } from "./query";

const USER_AGENT = "Mozilla/5.0 (compatible; ContentHubNewsAgent/1.0)";
const BRAVE_NEWS_URL = "https://api.search.brave.com/res/v1/news/search";
const BING_FEED_BASE = "https://www.bing.com/news/search";
const GOOGLE_FEED_BASE = "https://news.google.com/rss/search";
const DEFAULT_MARKET = "en-CA";
const RESULT_LIMIT = 5;
const REGION_FETCH_LIMIT = 20; // fetch more when filtering by region, so enough survive
const READ_TOP_N = 3;
const READ_TIMEOUT_MS = 8_000;
const MAX_ARTICLE_CHARS = 6_000;

export type NewsItem = {
  title: string;
  link: string;
  source: string;
  publishedAt: Date | null;
  snippet: string;
};

export type ResearchedItem = NewsItem & {
  articleText: string;
  sourceTextUnavailable: boolean;
};

export type NewsSearchResult = {
  usedLiveSearch: boolean;
  provider: "brave" | "bing" | "google" | "sample";
  items: NewsItem[]; // up to 5, newest first
  researched: ResearchedItem[]; // the top 3 of those, with article text read in
  regionDropped: number; // results left out for not mentioning the region
  backupUsed?: boolean; // true when the main source (Brave) was set up but another source answered
};

export type SearchOptions = {
  market?: string; // news edition, for example "en-CA"
  regionTerms?: string[]; // place names added to the search; with none, no region rule applies
  regionMatchTerms?: string[]; // place names a story must mention to count as in the region (default: regionTerms)
  regionMode?: RegionMode; // default "prefer": region matches first, nothing hidden
  freshness?: "day" | "week"; // only news from the past day or week; none = any age
};

// The one entry point the rest of the agent calls. "topic" is what to look
// for; when region terms are given, each source gets its own version of the
// query with the region added (see buildSearchQuery in query.ts).
export async function getNewsForTopic(topic: string, options: SearchOptions = {}): Promise<NewsSearchResult> {
  if (process.env.LIVE_SEARCH_ENABLED !== "true") {
    const items = buildSampleNewsItems(topic);
    const researched = items.slice(0, READ_TOP_N).map((item) => ({
      ...item,
      articleText: item.snippet,
      sourceTextUnavailable: true,
    }));
    return { usedLiveSearch: false, provider: "sample", items, researched, regionDropped: 0 };
  }

  const market = options.market ?? DEFAULT_MARKET;
  const terms = options.regionTerms ?? [];
  const mode = options.regionMode ?? "prefer";
  const fetchLimit = terms.length > 0 ? REGION_FETCH_LIMIT : RESULT_LIMIT;

  // Try Bing, then Google. A source that fails, or has nothing left after the
  // region rule, hands over to the next one.
  const attempts: { provider: "brave" | "bing" | "google"; search: () => Promise<NewsItem[]> }[] = [];
  // Brave comes first when its key is set. It is a proper search service, so it
  // is steadier than the public feeds below, which stay as the fallback.
  const braveKey = process.env.BRAVE_SEARCH_API_KEY;
  if (braveKey) {
    attempts.push({ provider: "brave", search: () => searchBraveNews(topic, fetchLimit, market, braveKey, options.freshness) });
  }
  attempts.push(
    { provider: "bing", search: () => searchBingNews(buildSearchQuery(topic, { terms }, "first"), fetchLimit, market) },
    { provider: "google", search: () => searchGoogleNews(buildSearchQuery(topic, { terms }, "any"), fetchLimit, market) },
  );
  let lastError: unknown;
  let empty: { provider: "brave" | "bing" | "google"; dropped: number } | null = null;
  for (const { provider, search } of attempts) {
    try {
      const found = keepRecent(await search(), options.freshness);
      const filtered = filterByRegion(found, options.regionMatchTerms ?? terms, mode);
      const items = filtered.items.slice(0, RESULT_LIMIT);
      if (items.length === 0) {
        console.warn(`News search via ${provider} found nothing usable.`);
        empty ??= { provider, dropped: filtered.dropped };
        continue;
      }
      const researched = await Promise.all(items.slice(0, READ_TOP_N).map(readArticle));
      console.info(`News search used ${provider}: ${items.length} results.`);
      const backupUsed = Boolean(braveKey) && provider !== "brave";
      return { usedLiveSearch: true, provider, items, researched, regionDropped: filtered.dropped, backupUsed };
    } catch (error) {
      lastError = error;
      // Only the source and the reason are logged: no search words, no key.
      console.warn(`News search via ${provider} failed:`, error instanceof Error ? error.message : "unknown error");
    }
  }
  if (empty) {
    return { usedLiveSearch: true, provider: empty.provider, items: [], researched: [], regionDropped: empty.dropped };
  }
  throw lastError ?? new Error("News search failed");
}

// With a freshness window, drop anything older than it. A story with no date
// is dropped too, because it cannot be shown to be recent. The public feeds
// have no date filter of their own, so this is what applies it to them.
export function keepRecent(items: NewsItem[], freshness?: "day" | "week", now = Date.now()): NewsItem[] {
  if (!freshness) return items;
  const cutoff = now - (freshness === "day" ? 1 : 7) * 86_400_000 - 3_600_000; // an hour of slack
  return items.filter((i) => i.publishedAt !== null && i.publishedAt.getTime() >= cutoff);
}

// --- Brave News Search API --------------------------------------------------
// Needs BRAVE_SEARCH_API_KEY (a secret, set in Vercel or .env.local). The
// country comes from the news edition ("en-CA" gives "CA").

export async function searchBraveNews(
  topic: string,
  limit: number,
  market: string,
  apiKey: string,
  freshness?: "day" | "week",
): Promise<NewsItem[]> {
  const country = (market.split("-")[1] ?? "").toUpperCase();
  const params = new URLSearchParams({ q: topic, count: String(Math.min(limit, 50)), spellcheck: "0" });
  if (country) params.set("country", country);
  if (freshness) params.set("freshness", freshness === "day" ? "pd" : "pw");
  const res = await fetch(`${BRAVE_NEWS_URL}?${params}`, {
    headers: { Accept: "application/json", "X-Subscription-Token": apiKey },
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Brave News returned ${res.status}`);
  return sortNewestFirst(parseBraveNews(await res.json())).slice(0, limit);
}

export function parseBraveNews(json: unknown): NewsItem[] {
  const results = (json as { results?: unknown })?.results;
  if (!Array.isArray(results)) return [];
  const out: NewsItem[] = [];
  for (const r of results as Record<string, unknown>[]) {
    const title = typeof r.title === "string" ? stripHtml(decodeXmlEntities(r.title)) : "";
    const link = typeof r.url === "string" ? r.url : "";
    if (!title || !/^https?:\/\//.test(link)) continue;
    const snippet = typeof r.description === "string" ? stripHtml(decodeXmlEntities(r.description)) : "";
    const meta = r.meta_url as { hostname?: unknown } | undefined;
    const source =
      (typeof meta?.hostname === "string" && meta.hostname.replace(/^www\./, "")) || "Unknown source";
    const when = typeof r.page_age === "string" ? new Date(r.page_age) : null;
    out.push({ title, link, source, publishedAt: when && !Number.isNaN(when.getTime()) ? when : null, snippet });
  }
  return out;
}

// --- Bing News RSS ----------------------------------------------------------
// Bing's <link> is a tracking redirect; the real article URL is in its own
// "url" query parameter. Source name is in the "News:Source" namespaced tag.

export async function searchBingNews(topic: string, limit = RESULT_LIMIT, market = DEFAULT_MARKET): Promise<NewsItem[]> {
  const url = `${BING_FEED_BASE}?q=${encodeURIComponent(topic)}&format=rss&setmkt=${encodeURIComponent(market)}`;
  const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) throw new Error(`Bing News RSS returned ${res.status}`);
  const xml = await res.text();
  return sortNewestFirst(parseBingNewsRss(xml)).slice(0, limit);
}

export function parseBingNewsRss(xml: string): NewsItem[] {
  const results: NewsItem[] = [];
  for (const block of xml.match(/<item>[\s\S]*?<\/item>/g) ?? []) {
    const title = stripHtml(decodeXmlEntities(extractTag(block, "title")));
    const rawLink = decodeXmlEntities(extractTag(block, "link"));
    const link = decodeBingRedirectLink(rawLink);
    const snippet = stripHtml(decodeXmlEntities(extractTag(block, "description")));
    const source = stripHtml(decodeXmlEntities(extractTag(block, "News:Source"))) || "Unknown source";
    const publishedAt = parsePubDate(extractTag(block, "pubDate"));

    if (!title || !link) continue;
    results.push({ title, link, source, publishedAt, snippet });
  }
  return results;
}

// Bing's apiclick.aspx redirect carries the real URL in its own "url" param.
function decodeBingRedirectLink(bingLink: string): string {
  try {
    return new URL(bingLink).searchParams.get("url") || bingLink;
  } catch {
    return bingLink;
  }
}

// --- Google News RSS (fallback) ---------------------------------------------
// Google's <link> is an opaque redirect with no decodable query param; it is
// resolved later, by following the real HTTP redirect when the page is read.
// Google's <description> is markup repeating the title and source, not a
// real summary, so the snippet it gives is weaker than Bing's.

export async function searchGoogleNews(topic: string, limit = RESULT_LIMIT, market = DEFAULT_MARKET): Promise<NewsItem[]> {
  const [lang, country = "CA"] = market.split("-");
  const url = `${GOOGLE_FEED_BASE}?q=${encodeURIComponent(topic)}&hl=${market}&gl=${country}&ceid=${country}:${lang}`;
  const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) throw new Error(`Google News RSS returned ${res.status}`);
  const xml = await res.text();
  return sortNewestFirst(parseGoogleNewsRss(xml)).slice(0, limit);
}

export function parseGoogleNewsRss(xml: string): NewsItem[] {
  const results: NewsItem[] = [];
  for (const block of xml.match(/<item>[\s\S]*?<\/item>/g) ?? []) {
    const title = stripHtml(decodeXmlEntities(extractTag(block, "title")));
    const link = decodeXmlEntities(extractTag(block, "link"));
    const snippet = stripHtml(decodeXmlEntities(extractTag(block, "description")));
    const source = stripHtml(decodeXmlEntities(extractTag(block, "source"))) || "Unknown source";
    const publishedAt = parsePubDate(extractTag(block, "pubDate"));

    if (!title || !link) continue;
    results.push({ title, link, source, publishedAt, snippet });
  }
  return results;
}

// --- Reading the article page -------------------------------------------------

async function readArticle(item: NewsItem): Promise<ResearchedItem> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), READ_TIMEOUT_MS);
  try {
    const res = await fetch(item.link, {
      headers: { "User-Agent": USER_AGENT },
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`Article page returned ${res.status}`);
    const html = await res.text();
    const text = extractParagraphText(html);
    if (!text) throw new Error("No paragraph text found on the page");
    return {
      ...item,
      link: res.url || item.link, // the resolved URL, after following any redirect (Google's wrapper included)
      articleText: text.slice(0, MAX_ARTICLE_CHARS),
      sourceTextUnavailable: false,
    };
  } catch {
    return { ...item, articleText: item.snippet, sourceTextUnavailable: true };
  } finally {
    clearTimeout(timer);
  }
}

// Crude but dependency-free. Most news sites wrap the real body in a
// semantic <article> or <main> tag, which excludes nav/footer chrome, so
// that is tried first. Falling back to the whole page means noisier text,
// not a failure — that tradeoff is a known limitation of this scraper.
function extractParagraphText(html: string): string {
  const container = html.match(/<article[^>]*>[\s\S]*?<\/article>/i)?.[0]
    ?? html.match(/<main[^>]*>[\s\S]*?<\/main>/i)?.[0]
    ?? html;
  const paragraphs = container.match(/<p[^>]*>[\s\S]*?<\/p>/gi) ?? [];
  return paragraphs
    .map((p) => stripHtml(decodeXmlEntities(p)).trim())
    .filter((p) => p.length > 40)
    .join("\n\n");
}

// --- Sample data (LIVE_SEARCH_ENABLED is not "true") -------------------------

function buildSampleNewsItems(topic: string): NewsItem[] {
  const now = Date.now();
  return [0, 1, 2].map((i) => ({
    title: `(SAMPLE) Headline ${i + 1} about ${topic}`,
    link: `https://example.com/sample-news/${i + 1}`,
    source: `Sample Source ${i + 1}`,
    publishedAt: new Date(now - i * 86_400_000),
    snippet: `This is placeholder search-result text standing in for a real news snippet about "${topic}". Live search is off (LIVE_SEARCH_ENABLED is not "true").`,
  }));
}

// --- Shared helpers -----------------------------------------------------------

function sortNewestFirst(items: NewsItem[]): NewsItem[] {
  return [...items].sort((a, b) => (b.publishedAt?.getTime() ?? 0) - (a.publishedAt?.getTime() ?? 0));
}

function parsePubDate(raw: string): Date | null {
  if (!raw) return null;
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function extractTag(block: string, tag: string): string {
  const match = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "i"));
  if (!match) return "";
  const raw = match[1].trim();
  const cdata = raw.match(/^<!\[CDATA\[([\s\S]*)\]\]>$/);
  return (cdata ? cdata[1] : raw).trim();
}

function decodeXmlEntities(s: string): string {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ");
}

function stripHtml(s: string): string {
  return s.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}
