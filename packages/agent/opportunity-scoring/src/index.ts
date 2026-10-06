// Opportunity scoring: ranks clusters and stores a plain-language reason.
// STUB. Real implementation is in the "improve scoring" step.
import type { WorkspaceConfig } from "@content-hub/core";

export type ScoredCluster = {
  title: string;
  relevance: number;
  score: number;
  scoreReasoning: string;
  lowerRanked: boolean;
};

export function scoreClusters(_config: WorkspaceConfig, _clusters: unknown[]): ScoredCluster[] {
  return [];
}
