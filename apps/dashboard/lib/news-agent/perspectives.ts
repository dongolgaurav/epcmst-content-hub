// Asks the model for a first "Our perspective" paragraph for each draft. Used by
// the Research page and by the automatic news run. A failure leaves that
// draft's perspective empty (null). The model never approves anything.
import { suggestPerspective, type LlmProvider, type WorkspaceConfig } from "@content-hub/core";
import type { Draft } from "./draft";

// Each request starts this long after the one before, so the model service is
// not hit with every request in the same instant (that makes it answer "busy").
const STAGGER_MS = 1000;

export async function writePerspectives(
  drafts: Pick<Draft, "headline" | "summary" | "paragraphs" | "topic">[],
  provider: LlmProvider | null,
  voice: WorkspaceConfig["voice"] | null,
  facts: string[] = [],
): Promise<(string | null)[]> {
  if (!provider || !voice) return drafts.map(() => null);
  return Promise.all(
    drafts.map((d, i) =>
      new Promise((r) => setTimeout(r, i * STAGGER_MS)).then(() =>
        suggestPerspective(provider, { headline: d.headline, summary: d.summary, paragraphs: d.paragraphs, keyword: d.topic, voice, facts }),
      ),
    ),
  );
}
