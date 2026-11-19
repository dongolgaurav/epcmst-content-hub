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

import { keepRecent } from "./search";

test("keepRecent keeps only stories inside the window, and drops undated ones", () => {
  const now = Date.parse("2026-11-19T12:00:00Z");
  const at = (h: number) => ({ title: "t", link: `https://x.test/${h}`, source: "s", snippet: "", publishedAt: new Date(now - h * 3_600_000) });
  const undated = { title: "t", link: "https://x.test/u", source: "s", snippet: "", publishedAt: null };
  const items = [at(2), at(20), at(30), at(24 * 6), at(24 * 9), undated];
  assert.deepEqual(keepRecent(items, "day", now).map((i) => i.link), ["https://x.test/2", "https://x.test/20"]);
  assert.equal(keepRecent(items, "week", now).length, 4);
  assert.equal(keepRecent(items, undefined, now).length, 6);
});
