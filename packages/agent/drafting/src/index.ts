// Drafting: page, frontmatter and social variants as structured output.
// STUB. Real implementation is in the "improve drafting" step. The depth
// guardrail (checkDraftDepth in @content-hub/core) runs on every draft.
import type { LlmProvider } from "@content-hub/core";

export type DraftOutput = {
  title: string;
  slug: string;
  description: string;
  body: string;
  targetKeywords: string[];
  socialVariants: { channel: "linkedin" | "x"; body: string }[];
};

export async function draftOpportunity(_provider: LlmProvider, _opportunity: unknown): Promise<DraftOutput> {
  throw new Error("Drafting is not implemented yet (stub).");
}
