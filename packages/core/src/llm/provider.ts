// LLM provider interface. The model only produces drafts and scores for a human
// to review. It never decides pass or fail on anything.
import type { z } from "zod";
import type { WorkspaceConfig } from "../config/workspace";

export type GenerateJsonInput<T> = {
  task: string;
  prompt: string;
  schema: z.ZodType<T>;
};

export interface LlmProvider {
  readonly name: "gemini" | "openrouter" | "synthetic";
  generateJson<T>(input: GenerateJsonInput<T>): Promise<T>;
}

export class DataPolicyError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DataPolicyError";
  }
}

// Choose the provider from the LLM_PROVIDER env var. A non-synthetic provider
// sends the workspace's data outside the app, so it is refused until the
// workspace's data_policy.external_llm_approved is true.
export function selectLlmProvider(
  env: { LLM_PROVIDER?: string },
  workspace: Pick<WorkspaceConfig, "externalLlmApproved">,
  factories: { gemini: () => LlmProvider; openrouter?: () => LlmProvider; synthetic: () => LlmProvider },
): LlmProvider {
  const name = env.LLM_PROVIDER ?? "synthetic";
  if (name === "synthetic") return factories.synthetic();
  if (name === "gemini") {
    if (!workspace.externalLlmApproved) {
      throw new DataPolicyError(
        "External LLM use is not approved for this workspace. Use LLM_PROVIDER=synthetic.",
      );
    }
    return factories.gemini();
  }
  if (name === "openrouter") {
    if (!workspace.externalLlmApproved) {
      throw new DataPolicyError(
        "External LLM use is not approved for this workspace. Use LLM_PROVIDER=synthetic.",
      );
    }
    if (!factories.openrouter) throw new Error("OpenRouter is not set up here.");
    return factories.openrouter();
  }
  throw new Error(`Unknown LLM_PROVIDER "${name}". Use "openrouter", "gemini" or "synthetic".`);
}
