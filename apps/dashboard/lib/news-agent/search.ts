// Searches for recent news on a topic. No API key needed: Google News publishes
// a public RSS feed per search query. Kept in its own file, behind one function,
// so the source can be swapped later (see docs/decisions.md, O-02) without
// touching the rest of the agent. Step 1 of the news agent. Verified against
// the live feed for "wildfire season".
export type NewsSearchResult = {
  title: string;
  link: string;
  source: string;
  publishedAt: Date | null;
};

const FEED_BASE = "https://news.google.com/rss/search";

// Fetches the feed for a topic and returns the most recent items, newest first.
export async function searchGoogleNews(topic: string, limit = 5): Promise<NewsSearchResult[]> {
  const url = `${FEED_BASE}?q=${encodeURIComponent(topic)}&hl=en-CA&gl=CA&ceid=CA:en`;
  const res = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0 (compatible; ContentHubNewsAgent/1.0)" },
  });
  if (!res.ok) {
    throw new Error(`Google News RSS returned ${res.status}`);
  }
  const xml = await res.text();
  return parseGoogleNewsRss(xml)
    .sort((a, b) => (b.publishedAt?.getTime() ?? 0) - (a.publishedAt?.getTime() ?? 0))
    .slice(0, limit);
}

// Exported so it can be unit tested against a saved feed without a network call.
export function parseGoogleNewsRss(xml: string): NewsSearchResult[] {
  const results: NewsSearchResult[] = [];
  const itemBlocks = xml.match(/<item>[\s\S]*?<\/item>/g) ?? [];

  for (const block of itemBlocks) {
    const title = stripHtml(decodeXmlEntities(extractTag(block, "title")));
    const link = decodeXmlEntities(extractTag(block, "link"));
    const source = stripHtml(decodeXmlEntities(extractTag(block, "source"))) || "Unknown source";
    const pubDateRaw = extractTag(block, "pubDate");

    if (!title || !link) continue;

    const parsedDate = pubDateRaw ? new Date(pubDateRaw) : null;
    const publishedAt = parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate : null;

    results.push({ title, link, source, publishedAt });
  }

  return results;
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
    .replace(/&#39;|&apos;/g, "'");
}

function stripHtml(s: string): string {
  return s.replace(/<[^>]*>/g, "").trim();
}
