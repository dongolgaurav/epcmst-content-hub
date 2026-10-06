// DEPTH GUARDRAIL. Plain code, not an LLM judgement. A draft cannot enter the
// review inbox unless it has (a) a target keyword, (b) a filled-in perspective
// section and (c) a source link. This stops thin, mass-produced content.
export type DraftForGuard = {
  targetKeywords: string[];
  body: string;
  sourceUrl: string | null;
};

export type GuardResult = { ok: true } | { ok: false; problems: string[] };

const MIN_PERSPECTIVE_CHARS = 40;

export function checkDraftDepth(draft: DraftForGuard, perspectiveHeading: string): GuardResult {
  const problems: string[] = [];

  if (draft.targetKeywords.length === 0) {
    problems.push("The draft does not target any keyword.");
  }

  const perspective = extractSection(draft.body, perspectiveHeading);
  if (perspective === null) {
    problems.push(`The draft has no "${perspectiveHeading}" section.`);
  } else if (perspective.length < MIN_PERSPECTIVE_CHARS) {
    problems.push(`The "${perspectiveHeading}" section is too short to be useful.`);
  }

  if (!draft.sourceUrl || !/^https?:\/\//.test(draft.sourceUrl)) {
    problems.push("The draft has no source link.");
  }

  return problems.length === 0 ? { ok: true } : { ok: false, problems };
}

// Returns the text under a "## heading" up to the next "## " heading, or null.
function extractSection(body: string, heading: string): string | null {
  const lines = body.split("\n");
  const start = lines.findIndex(
    (line) => line.trim().replace(/^##\s*/, "").toLowerCase() === heading.toLowerCase(),
  );
  if (start === -1) return null;
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => /^##\s/.test(line));
  return rest
    .slice(0, end === -1 ? undefined : end)
    .join("\n")
    .trim();
}
