// Signal capture: keyword-driven article search and dedupe.
// STUB. Real implementation is in the "improve signal capture" step.
import type { WorkspaceConfig } from "@content-hub/core";

export type SearchQuery = { text: string; keywords: string[] };

// Builds queries from seo_targets categories, skipping too-generic terms as
// standalone queries and keeping one representative per near-duplicate group.
export function buildQueries(_config: WorkspaceConfig): SearchQuery[] {
  return [];
}
