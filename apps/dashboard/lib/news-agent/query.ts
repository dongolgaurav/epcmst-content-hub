// Builds the news search and applies the region rule. Pure functions, no
// network, so they are easy to test. Region data comes from workspace config.
import type { NewsItem } from "./search";

export type Region = { label: string; terms: string[]; market: string };

const MAX_QUERY_CHARS = 200;

export type QueryStyle = "any" | "first";

// The angle is what to look for ("major project announced"), the region is
// where. "any" adds all the places as ("Alberta" OR "British Columbia"),
// which Google handles well. Bing ignores OR groups and returns few, mostly
// off-region stories, so "first" adds only the first place name.
export function buildSearchQuery(angle: string, region?: Pick<Region, "terms">, style: QueryStyle = "any"): string {
  const terms = (region?.terms ?? []).map((t) => t.trim()).filter(Boolean);
  // A place name already in the angle ("... announced Alberta") would be ANDed
  // with the region group and shut out the other places, so it is removed.
  const withoutPlaces = terms.reduce((text, t) => text.replace(new RegExp(toWordPattern(t).source, "giu"), " "), angle);
  const base = withoutPlaces.replace(/\s+/g, " ").trim();
  if (terms.length === 0) return base.slice(0, MAX_QUERY_CHARS);
  const used = style === "first" ? terms.slice(0, 1) : terms;
  const quoted = used.map((t) => (/\s/.test(t) ? `"${t}"` : t));
  const group = quoted.length === 1 ? quoted[0] : `(${quoted.join(" OR ")})`;
  // Keep the region intact if the angle is long: trim the angle, not the place names.
  const room = Math.max(0, MAX_QUERY_CHARS - group.length - 1);
  return `${base.slice(0, room).trim()} ${group}`.trim();
}

export type RegionMode = "strict" | "prefer";

export type RegionFilterResult = { items: NewsItem[]; matched: number; dropped: number };

// "strict" keeps only items that mention a place in the region. "prefer"
// keeps everything but puts those that do first. Order within each group is
// unchanged (already newest first).
export function filterByRegion(items: NewsItem[], terms: string[], mode: RegionMode): RegionFilterResult {
  const patterns = terms.map((t) => t.trim()).filter(Boolean).map(toWordPattern);
  if (patterns.length === 0) return { items, matched: items.length, dropped: 0 };

  const inRegion = (item: NewsItem) => {
    const text = `${item.title} ${item.snippet}`;
    return patterns.some((p) => p.test(text));
  };
  const hits = items.filter(inRegion);
  const misses = items.filter((i) => !inRegion(i));

  return mode === "strict"
    ? { items: hits, matched: hits.length, dropped: misses.length }
    : { items: [...hits, ...misses], matched: hits.length, dropped: 0 };
}

// Whole-word, case-insensitive, so "Alberta" does not match "Albertan"
// but "Alberta's" and "Alberta," do.
function toWordPattern(term: string): RegExp {
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
  return new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, "iu");
}
