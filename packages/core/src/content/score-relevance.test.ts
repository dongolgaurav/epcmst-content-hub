import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanRelevance, pickStoriesToDraft, scoreRelevance } from "./score-relevance";
import { createSyntheticProvider } from "../llm/synthetic";

const input = { headline: "Example project approved", snippet: "A plan.", topic: "example topic", location: "Freedonia", voice: { angle: "Plain.", requiredAngle: "Operators." } };

test("cleanRelevance keeps the score between 0 and 1 and tidies the reason", () => {
  assert.deepEqual(cleanRelevance({ score: 1.7, reason: "  A  real   project. " }), { score: 1, reason: "A real project." });
  assert.equal(cleanRelevance({ score: -2, reason: "x" })?.score, 0);
  assert.equal(cleanRelevance({ score: 0.5, reason: "   " }), null);
  assert.equal(cleanRelevance({ score: Number.NaN, reason: "x" }), null);
});

test("scoreRelevance returns the model's score, or null when it fails", async () => {
  const ok = createSyntheticProvider({ relevance: { score: 0.8, reason: "A new contract." } });
  assert.deepEqual(await scoreRelevance(ok, input), { score: 0.8, reason: "A new contract." });
  const broken = createSyntheticProvider({});
  assert.equal(await scoreRelevance(broken, input), null);
});

test("pickStoriesToDraft applies the threshold and the limit, highest first, and skips unscored stories", () => {
  const s = (id: string, score: number | null) => ({ id, relevance: score === null ? null : { score, reason: "r" } });
  const picked = pickStoriesToDraft([s("a", 0.4), s("b", 0.9), s("c", null), s("d", 0.6), s("e", 0.7)], { threshold: 0.5, limit: 2 });
  assert.deepEqual(picked.map((p) => p.id), ["b", "e"]);
  assert.deepEqual(pickStoriesToDraft([s("a", 0.9)], { threshold: 0.5, limit: 0 }), []);
});
