// LanguageTool: a spelling and grammar check for a draft before it is approved.
// The free public service needs no key. It accepts up to 20 KB a request and
// about 20 requests a minute. Only the draft's own text is sent.
const ENDPOINT = "https://api.languagetool.org/v2/check";
const MAX_CHARS = 18_000;

export type WritingIssue = {
  message: string; // plain explanation from LanguageTool
  excerpt: string; // the words around the problem
  problem: string; // the exact words it flagged
  suggestions: string[];
};

export async function checkWriting(text: string, language = "en-CA"): Promise<WritingIssue[]> {
  const body = new URLSearchParams({ text: text.slice(0, MAX_CHARS), language });
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
    body,
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`LanguageTool answered ${res.status}`);
  const data = (await res.json()) as {
    matches?: {
      message: string;
      replacements?: { value: string }[];
      context?: { text: string; offset: number; length: number };
    }[];
  };
  return (data.matches ?? []).map((m) => {
    const ctx = m.context ?? { text: "", offset: 0, length: 0 };
    return {
      message: m.message,
      excerpt: ctx.text,
      problem: ctx.text.slice(ctx.offset, ctx.offset + ctx.length),
      suggestions: (m.replacements ?? []).slice(0, 3).map((r) => r.value),
    };
  });
}
