// Measurement: counts published coverage per keyword, feeding back into scoring.
// STUB. Real implementation is in the measurement step.
export type KeywordCoverageCount = { keyword: string; publishedCount: number };

export async function computeCoverage(): Promise<KeywordCoverageCount[]> {
  return [];
}
