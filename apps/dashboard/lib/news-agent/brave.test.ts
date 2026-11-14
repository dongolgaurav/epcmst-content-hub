import { test } from "node:test";
import assert from "node:assert/strict";
import { parseBraveNews } from "./search";

test("parseBraveNews reads title, link, source, date and snippet", () => {
  const items = parseBraveNews({
    results: [
      { title: "Pipeline <b>permit</b> approved", url: "https://www.news.test/a", description: "A &amp; B", page_age: "2026-11-10T12:00:00", meta_url: { hostname: "www.news.test" } },
      { title: "No link here" },
      { title: "Bad link", url: "javascript:alert(1)" },
    ],
  });
  assert.equal(items.length, 1);
  assert.equal(items[0].title, "Pipeline permit approved");
  assert.equal(items[0].source, "news.test");
  assert.equal(items[0].snippet, "A & B");
  assert.ok(items[0].publishedAt instanceof Date);
});

test("parseBraveNews returns nothing for an unexpected reply", () => {
  assert.deepEqual(parseBraveNews(null), []);
  assert.deepEqual(parseBraveNews({ results: "x" }), []);
});
