// OpenRouter provider. One key reaches many models, including free ones. The
// model only writes drafts for a human to review; it never decides anything.
// Used only after the workspace allows outside language models (see
// selectLlmProvider). The key is read by the caller and never logged.
import type { GenerateJsonInput, LlmProvider } from "./provider";

const ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";

export type OpenRouterConfig = {
  apiKey: string;
  model: string; // the first choice
  fallbackModels?: string[]; // asked at the same time as the first choice
  totalBudgetMs?: number; // the most time one request may take
  retryBaseMs?: number; // first wait before asking a busy model again
  fetchImpl?: typeof fetch;
};

export function createOpenRouterProvider(config: OpenRouterConfig): LlmProvider {
  const doFetch = config.fetchImpl ?? fetch;
  return {
    name: "openrouter",
    async generateJson<T>({ prompt, schema }: GenerateJsonInput<T>): Promise<T> {
      const models = [...new Set([config.model, ...(config.fallbackModels ?? [])])];
      // Every model is asked at once and the first usable answer wins, so one
      // slow model cannot use up the time of the others. One time limit covers
      // them all, so the page that is waiting is never stalled.
      const stop = new AbortController();
      const budget = config.totalBudgetMs ?? 30_000;
      const deadline = Date.now() + budget;
      const signal = AbortSignal.any([stop.signal, AbortSignal.timeout(budget)]);
      try {
        return await Promise.any(models.map((model) => askWithRetry(model, prompt, schema, signal, deadline)));
      } catch (error) {
        const reasons = error instanceof AggregateError ? error.errors : [error];
        throw new Error(reasons.map((r) => (r instanceof Error ? r.message : String(r))).join(" | "));
      } finally {
        stop.abort(); // stop the slower calls once one has answered
      }
    },
  };

  // A model that says it is busy (429) is asked again after a short wait, as
  // long as there is time left. Any other failure ends that model's turn.
  async function askWithRetry<T>(
    model: string,
    prompt: string,
    schema: GenerateJsonInput<T>["schema"],
    signal: AbortSignal,
    deadline: number,
  ): Promise<T> {
    for (let attempt = 1; ; attempt++) {
      try {
        return await callModel(model, prompt, schema, signal);
      } catch (error) {
        const busy = error instanceof BusyError;
        const wait = (config.retryBaseMs ?? 1500) * attempt;
        if (!busy || signal.aborted || Date.now() + wait + 3000 > deadline) throw error;
        await new Promise((resolve) => setTimeout(resolve, wait));
      }
    }
  }

  async function callModel<T>(
    model: string,
    prompt: string,
    schema: GenerateJsonInput<T>["schema"],
    signal: AbortSignal,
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
      signal,
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      const message = `The language model service answered ${res.status} for ${model}. ${detail.slice(0, 120)}`.trim();
      throw res.status === 429 ? new BusyError(message) : new Error(message);
    }
    const data = (await res.json()) as { choices?: { message?: { content?: unknown } }[] };
    const text = data.choices?.[0]?.message?.content;
    if (typeof text !== "string") throw new Error(`${model} returned no text.`);
    try {
      return schema.parse(JSON.parse(extractJson(text)));
    } catch {
      throw new Error(`${model} did not return usable JSON.`);
    }
  }
}

// Some models wrap JSON in code fences or add a sentence around it.
function extractJson(text: string): string {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end <= start) throw new Error("The language model did not return JSON.");
  return text.slice(start, end + 1);
}

class BusyError extends Error {}
