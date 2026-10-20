// Synthetic drafter (job B3). Builds one draft per researched article using
// plain code only: no language model, no network call, nothing invented. It
// reuses the article's own sentences, so a draft is a short, attributed
// digest of what the source says. A real model can replace draftFromSource
// later without changing the Draft shape or the review screen.
import type { ResearchedItem } from "./search";

export type Draft = {
  id: string;
  sample: boolean; // true = placeholder content, not from a real article
  drafter: "synthetic";
  status: "pending_review";
  topic: string;
  headline: string;
  summary: string;
  paragraphs: string[]; // 1 to 3
  sourceTextUnavailable: boolean;
  source: { name: string; url: string; date: string };
};

const MIN_SENTENCE_CHARS = 50;
const MAX_SENTENCE_CHARS = 320;
const SENTENCES_PER_PARAGRAPH = 2;
const MAX_PARAGRAPHS = 3;
const MAX_SUMMARY_CHARS = 180;

export function draftFromSource(topic: string, item: ResearchedItem, index: number): Draft {
  const title = cleanText(item.title);
  const sentences = pickSentences(cleanText(item.articleText), title);
  const paragraphs: string[] = [];
  for (let i = 0; i < sentences.length && paragraphs.length < MAX_PARAGRAPHS; i += SENTENCES_PER_PARAGRAPH) {
    paragraphs.push(sentences.slice(i, i + SENTENCES_PER_PARAGRAPH).join(" "));
  }
  if (paragraphs.length === 0) paragraphs.push(cleanText(item.snippet) || title);

  return {
    id: `draft-${index + 1}`,
    sample: false,
    drafter: "synthetic",
    status: "pending_review",
    topic,
    headline: title,
    summary: clip(sentences[0] ?? (cleanText(item.snippet) || title), MAX_SUMMARY_CHARS),
    paragraphs,
    sourceTextUnavailable: item.sourceTextUnavailable,
    source: {
      name: item.source || "Unknown source",
      url: item.link,
      date: item.publishedAt ? item.publishedAt.toISOString().slice(0, 10) : "Date unknown",
    },
  };
}

// Whole sentences of readable length, dropping repeats and the headline
// itself. Short fragments are usually menu items or captions.
function pickSentences(text: string, title: string): string[] {
  const seen = new Set<string>([normalise(title)]);
  const out: string[] = [];
  for (const raw of text.replace(/\s+/g, " ").split(/(?<=[.!?])\s+(?=[A-Z"'“])/)) {
    const s = raw.trim();
    if (s.length < MIN_SENTENCE_CHARS || s.length > MAX_SENTENCE_CHARS) continue;
    if (!/[.!?"”]$/.test(s)) continue;
    if (BOILERPLATE.test(s)) continue;
    const key = normalise(s);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(s);
    if (out.length >= SENTENCES_PER_PARAGRAPH * MAX_PARAGRAPHS) break;
  }
  return out;
}

// Page furniture that survives the lightweight scraper: audio players,
// share buttons, newsletter prompts, cookie and copyright lines.
const BOILERPLATE =
  /listen to this article|audio version|social sharing|sign up|subscribe|newsletter|cookie|all rights reserved|click here|follow us|read more|advertisement|working with our partners/i;

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ",
  rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", ndash: "–", mdash: "—", hellip: "…",
};

// Decodes HTML entities and repairs text that was read as Latin-1 when it was
// really UTF-8 (shows up as "â€™" in place of an apostrophe).
function cleanText(raw: string): string {
  let s = raw
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => NAMED_ENTITIES[n.toLowerCase()] ?? m);
  if (/[âÃ]/.test(s)) s = repairLatin1(s);
  return s.replace(/\s+/g, " ").trim();
}

// Reverse of reading UTF-8 bytes as Windows-1252. Returns the input unchanged
// if it does not round-trip to valid UTF-8.
const CP1252_BYTE_FOR = (() => {
  const decoder = new TextDecoder("windows-1252");
  const map = new Map<string, number>();
  for (let b = 0; b < 256; b++) map.set(decoder.decode(Uint8Array.of(b)), b);
  return map;
})();

function repairLatin1(s: string): string {
  const bytes: number[] = [];
  for (const ch of s) {
    const b = CP1252_BYTE_FOR.get(ch);
    if (b === undefined) return s; // has a character a Latin-1 read could not produce
    bytes.push(b);
  }
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(bytes));
  } catch {
    return s;
  }
}

function normalise(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function clip(s: string, max: number): string {
  if (s.length <= max) return s;
  const cut = s.slice(0, max).replace(/\s+\S*$/, "");
  return `${cut}…`;
}
