// Deterministic provider for development, tests and the vertical slice.
// It returns canned fixtures, so no data leaves the machine.
import type { GenerateJsonInput, LlmProvider } from "./provider";

export function createSyntheticProvider(fixtures: Record<string, unknown>): LlmProvider {
  return {
    name: "synthetic",
    async generateJson<T>({ task, schema }: GenerateJsonInput<T>): Promise<T> {
      if (!(task in fixtures)) {
        throw new Error(`Synthetic provider has no fixture for task "${task}".`);
      }
      return schema.parse(fixtures[task]);
    },
  };
}
