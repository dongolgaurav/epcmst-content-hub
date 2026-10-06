// Gemini provider. STUB. It is wired into selection but makes no network call
// until the sponsor approves external LLM use for the workspace.
import type { LlmProvider } from "./provider";

export function createGeminiProvider(_config: { apiKey: string; model: string }): LlmProvider {
  return {
    name: "gemini",
    async generateJson() {
      throw new Error("Gemini provider is not implemented yet (stubbed in phase 0 scaffold).");
    },
  };
}
