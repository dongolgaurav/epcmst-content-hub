// Chooses the language model that suggests perspectives. Returns null when none
// is switched on, so drafts are saved with an empty perspective as before.
// The workspace's data_policy decides whether an outside model may be used.
import { createOpenRouterProvider, selectLlmProvider, createSyntheticProvider, type LlmProvider, type WorkspaceConfig } from "@content-hub/core";

export function getPerspectiveProvider(workspace: Pick<WorkspaceConfig, "externalLlmApproved">): LlmProvider | null {
  if ((process.env.LLM_PROVIDER ?? "synthetic") !== "openrouter") return null;
  const apiKey = process.env.OPENROUTER_API_KEY;
  const model = process.env.OPENROUTER_MODEL;
  // Free models are often busy, so a few others are tried in turn.
  const fallbackModels = (process.env.OPENROUTER_FALLBACK_MODELS ?? "google/gemma-4-26b-a4b-it:free,nvidia/nemotron-3-ultra-550b-a55b:free")
    .split(",")
    .map((m) => m.trim())
    .filter((m) => m && m !== model);
  if (!apiKey || !model) return null;
  try {
    return selectLlmProvider({ LLM_PROVIDER: "openrouter" }, workspace, {
      gemini: () => {
        throw new Error("Not used.");
      },
      openrouter: () => createOpenRouterProvider({ apiKey, model, fallbackModels }),
      synthetic: () => createSyntheticProvider({}),
    });
  } catch {
    return null; // not approved for this workspace
  }
}
