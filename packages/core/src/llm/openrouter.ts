// OpenRouter provider. One key reaches many models, including free ones. The
// model only writes drafts for a human to review; it never decides anything.
// Used only after the workspace allows outside language models (see
// selectLlmProvider). The key is read by the caller and never logged.
import type { GenerateJsonInput, LlmProvider } from "./provider";

const ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";

export type OpenRouterConfig = {
  apiKey: string;
  model: string; // the first choice
  fallbackModels?: string[]; // tried in order when the first is busy or unavailable
  retryDelayMs?: number;
  totalBudgetMs?: number; // the most time one request may take across all models and retries
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
};

export function createOpenRouterProvider(config: OpenRouterConfig): LlmProvider {
  const doFetch = config.fetchImpl ?? fetch;
  return {
    name: "openrouter",
    async generateJson<T>({ prompt, schema }: GenerateJsonInput<T>): Promise<T> {
      const models = [config.model, ...(config.fallbackModels ?? [])];
      let lastError = new Error("No language model is set up.");
      // One overall time limit, so a slow model cannot stall the page that is waiting.
      const deadline = Date.now() + (config.totalBudgetMs ?? 20_000);
      const perCall = config.timeoutMs ?? 12_000;
      const retryDelay = config.retryDelayMs ?? 2000;
      // Free models are often busy (429). Try each model, then wait and go round once more.
      rounds: for (let round = 0; round < 2; round++) {
        if (round > 0) {
          if (deadline - Date.now() < retryDelay + 3000) break;
          await new Promise((r) => setTimeout(r, retryDelay));
        }
        for (const model of models) {
          const left = deadline - Date.now();
          if (left < 3000) break rounds;
          try {
            return await callModel(model, prompt, schema, Math.min(perCall, left));
          } catch (error) {
            lastError = error instanceof Error ? error : lastError;
          }
        }
      }
      throw lastError;
    },
  };

  async function callModel<T>(
    model: string,
    prompt: string,
    schema: GenerateJsonInput<T>["schema"],
    timeoutMs: number,
  ): Promise<T> {
    const res = await doFetch(ENDPOINT, {
      method: "POST",
      headers: { Authorization: `Bearer ${config.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        temperature: 0.4,
        messages: [
          { role: "system", content: "Reply with one JSON object only. No markdown, no explanation." },
          { role: "user", content: prompt },
        ],
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      throw new Error(`The language model service answered ${res.status} for ${model}. ${detail.slice(0, 120)}`.trim());
    }
    const data = (await res.json()) as { choices?: { message?: { content?: unknown } }[] };
    const text = data.choices?.[0]?.message?.content;
    if (typeof text !== "string") throw new Error("The language model returned no text.");
    return schema.parse(JSON.parse(extractJson(text)));
  }
}

// Some models wrap JSON in code fences or add a sentence around it.
function extractJson(text: string): string {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end <= start) throw new Error("The language model did not return JSON.");
  return text.slice(start, end + 1);
}
