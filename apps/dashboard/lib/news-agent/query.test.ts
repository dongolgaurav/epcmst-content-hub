import { test } from "node:test";
import assert from "node:assert/strict";
import { buildSearchQuery, filterByRegion } from "./query";
import type { NewsItem } from "./search";

const item = (title: string, snippet = ""): NewsItem => ({ title, link: "https://x.test/" + title, source: "s", publishedAt: null, snippet });

test("query with no region is just the angle, tidied", () => {
  assert.equal(buildSearchQuery("  major   project announced "), "major project announced");
});

test("query adds one place name without brackets", () => {
  assert.equal(buildSearchQuery("permitting update", { terms: ["Alberta"] }), "permitting update Alberta");
});

test("query groups several places with OR and quotes multi-word names", () => {
  assert.equal(
    buildSearchQuery("project announced", { terms: ["Alberta", "British Columbia"] }),
    'project announced (Alberta OR "British Columbia")',
  );
});

test("first style adds only the first place name", () => {
  assert.equal(buildSearchQuery("project announced", { terms: ["Alberta", "Calgary"] }, "first"), "project announced Alberta");
  assert.equal(buildSearchQuery("project announced", { terms: ["British Columbia", "B.C."] }, "first"), 'project announced "British Columbia"');
});

test("a place name already in the angle is not ANDed with the region group", () => {
  assert.equal(
    buildSearchQuery("major project announced Alberta", { terms: ["Alberta", "British Columbia"] }),
    'major project announced (Alberta OR "British Columbia")',
  );
});

test("long angle is trimmed, place names are kept whole", () => {
  const q = buildSearchQuery("x".repeat(500), { terms: ["Alberta", "British Columbia"] });
  assert.ok(q.length <= 200);
  assert.ok(q.endsWith('(Alberta OR "British Columbia")'));
});

test("strict keeps only items that mention the region", () => {
  const items = [item("Nova Scotia wildfire season ends"), item("Alberta pipeline approved"), item("Plan for B.C. dam", "in British Columbia")];
  const r = filterByRegion(items, ["Alberta", "British Columbia"], "strict");
  assert.deepEqual(r.items.map((i) => i.title), ["Alberta pipeline approved", "Plan for B.C. dam"]);
  assert.equal(r.dropped, 1);
});

test("prefer keeps everything, region matches first, order otherwise stable", () => {
  const items = [item("A elsewhere"), item("B Alberta"), item("C elsewhere"), item("D Alberta")];
  const r = filterByRegion(items, ["Alberta"], "prefer");
  assert.deepEqual(r.items.map((i) => i.title), ["B Alberta", "D Alberta", "A elsewhere", "C elsewhere"]);
  assert.equal(r.dropped, 0);
});

test("matching is whole-word and case-insensitive", () => {
  const items = [item("alberta's budget"), item("Albertan farmers"), item("ALBERTA, again")];
  const r = filterByRegion(items, ["Alberta"], "strict");
  assert.deepEqual(r.items.map((i) => i.title), ["alberta's budget", "ALBERTA, again"]);
});

test("no terms means no region rule", () => {
  const items = [item("anything")];
  assert.deepEqual(filterByRegion(items, [], "strict").items, items);
});
