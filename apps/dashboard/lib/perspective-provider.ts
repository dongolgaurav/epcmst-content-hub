// Chooses the language model that suggests perspectives. Returns null when none
// is switched on, so drafts are saved with an empty perspective as before.
// The workspace's data_policy decides whether an outside model may be used.
import { createOpenRouterProvider, selectLlmProvider, createSyntheticProvider, type LlmProvider, type WorkspaceConfig } from "@content-hub/core";

export function getPerspectiveProvider(workspace: Pick<WorkspaceConfig, "externalLlmApproved">): LlmProvider | null {
  if ((process.env.LLM_PROVIDER ?? "synthetic") !== "openrouter") return null;
  const apiKey = process.env.OPENROUTER_API_KEY;
  const model = process.env.OPENROUTER_MODEL;
  if (!apiKey || !model) return null;
  try {
    return selectLlmProvider({ LLM_PROVIDER: "openrouter" }, workspace, {
      gemini: () => {
        throw new Error("Not used.");
      },
      openrouter: () => createOpenRouterProvider({ apiKey, model }),
      synthetic: () => createSyntheticProvider({}),
    });
  } catch {
    return null; // not approved for this workspace
  }
}
