// Finds recent news on a topic, then reads the top articles' text.
// No API key needed: both sources are public RSS feeds. Kept in one file,
// behind one function, so the source can be swapped later (see
// docs/decisions.md, O-02) without touching the rest of the agent.
//
// LIVE_SEARCH_ENABLED gates all of this. When it is not exactly "true",
// getNewsForTopic returns 3 clearly labelled sample items instead, so the
// rest of the agent can be built and demoed without a live search. Default
// is false (sample data).

const USER_AGENT = "Mozilla/5.0 (compatible; ContentHubNewsAgent/1.0)";
const BING_FEED_BASE = "https://www.bing.com/news/search";
const GOOGLE_FEED_BASE = "https://news.google.com/rss/search";
const RESULT_LIMIT = 5;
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
  provider: "bing" | "google" | "sample";
  items: NewsItem[]; // up to 5, newest first
  researched: ResearchedItem[]; // the top 3 of those, with article text read in
};

// The one entry point the rest of the agent calls.
export async function getNewsForTopic(topic: string): Promise<NewsSearchResult> {
  if (process.env.LIVE_SEARCH_ENABLED !== "true") {
    const items = buildSampleNewsItems(topic);
    const researched = items.slice(0, READ_TOP_N).map((item) => ({
      ...item,
      articleText: item.snippet,
      sourceTextUnavailable: true,
    }));
    return { usedLiveSearch: false, provider: "sample", items, researched };
  }

  let items: NewsItem[];
  let provider: "bing" | "google";
  try {
    items = await searchBingNews(topic, RESULT_LIMIT);
    if (items.length === 0) throw new Error("Bing News RSS returned no items");
    provider = "bing";
  } catch {
    items = await searchGoogleNews(topic, RESULT_LIMIT);
    provider = "google";
  }

  const researched = await Promise.all(items.slice(0, READ_TOP_N).map(readArticle));
  return { usedLiveSearch: true, provider, items, researched };
}

// --- Bing News RSS ----------------------------------------------------------
// Bing's <link> is a tracking redirect; the real article URL is in its own
// "url" query parameter. Source name is in the "News:Source" namespaced tag.

export async function searchBingNews(topic: string, limit = RESULT_LIMIT): Promise<NewsItem[]> {
  const url = `${BING_FEED_BASE}?q=${encodeURIComponent(topic)}&format=rss`;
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

export async function searchGoogleNews(topic: string, limit = RESULT_LIMIT): Promise<NewsItem[]> {
  const url = `${GOOGLE_FEED_BASE}?q=${encodeURIComponent(topic)}&hl=en-CA&gl=CA&ceid=CA:en`;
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
