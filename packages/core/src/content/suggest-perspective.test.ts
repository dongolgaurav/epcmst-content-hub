import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanPerspective, suggestPerspective } from "./suggest-perspective";
import { createOpenRouterProvider } from "../llm/openrouter";
import { selectLlmProvider, DataPolicyError } from "../llm/provider";
import { createSyntheticProvider } from "../llm/synthetic";

const input = {
  headline: "Example utility plans upgrade",
  summary: "A plan.",
  paragraphs: ["One.", "Two."],
  keyword: "example keyword",
  voice: { angle: "Plain.", requiredAngle: "What it means for an operator." },
};
const good = "This matters for local operators because planning windows tighten when an upgrade is announced, so early contact with the owner is worth it.";

function fakeFetch(content: unknown, ok = true): typeof fetch {
  return (async () => ({ ok, status: ok ? 200 : 500, json: async () => ({ choices: [{ message: { content } }] }) })) as unknown as typeof fetch;
}

test("cleanPerspective trims, drops a heading, and rejects too short or too long", () => {
  assert.equal(cleanPerspective(`## Our perspective\n\n${good}`), good);
  assert.equal(cleanPerspective("Too short."), null);
  assert.equal(cleanPerspective("x ".repeat(600)), null);
});

test("suggestPerspective returns text from the model, even inside code fences", async () => {
  const provider = createOpenRouterProvider({ apiKey: "k", model: "m", fetchImpl: fakeFetch("```json\n" + JSON.stringify({ perspective: good }) + "\n```") });
  assert.equal(await suggestPerspective(provider, input), good);
});

test("suggestPerspective returns null when the service fails or the reply is not JSON", async () => {
  assert.equal(await suggestPerspective(createOpenRouterProvider({ apiKey: "k", model: "m", fetchImpl: fakeFetch("", false) }), input), null);
  assert.equal(await suggestPerspective(createOpenRouterProvider({ apiKey: "k", model: "m", fetchImpl: fakeFetch("sorry") }), input), null);
});

test("openrouter is refused unless the workspace allows outside models", () => {
  const f = { gemini: () => createSyntheticProvider({}), openrouter: () => createSyntheticProvider({}), synthetic: () => createSyntheticProvider({}) };
  assert.throws(() => selectLlmProvider({ LLM_PROVIDER: "openrouter" }, { externalLlmApproved: false }, f), DataPolicyError);
  assert.doesNotThrow(() => selectLlmProvider({ LLM_PROVIDER: "openrouter" }, { externalLlmApproved: true }, f));
});

test("a busy first model falls back to the next one", async () => {
  let calls = 0;
  const f = (async () => {
    calls += 1;
    return calls === 1
      ? { ok: false, status: 429, text: async () => "busy", json: async () => ({}) }
      : { ok: true, status: 200, json: async () => ({ choices: [{ message: { content: JSON.stringify({ perspective: good }) } }] }) };
  }) as unknown as typeof fetch;
  const provider = createOpenRouterProvider({ apiKey: "k", model: "a", fallbackModels: ["b"], retryDelayMs: 1, fetchImpl: f });
  assert.equal(await suggestPerspective(provider, input), good);
  assert.equal(calls, 2);
});
