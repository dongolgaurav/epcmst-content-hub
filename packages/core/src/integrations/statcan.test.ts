import { test } from "node:test";
import assert from "node:assert/strict";
import { figuresAsFacts, getMarketFigures } from "./statcan";

test("each figure is matched to its own series, whatever order the answers come in", async () => {
  const realFetch = globalThis.fetch;
  globalThis.fetch = (async () => ({
    ok: true,
    json: async () => [
      { status: "SUCCESS", object: { productId: 1, coordinate: "b", vectorDataPoint: [{ refPer: "2026-04-01", value: 100 }, { refPer: "2026-07-01", value: 110 }] } },
      { status: "SUCCESS", object: { productId: 1, coordinate: "a", vectorDataPoint: [{ refPer: "2026-04-01", value: 200 }, { refPer: "2026-07-01", value: 190 }] } },
    ],
  })) as unknown as typeof fetch;
  try {
    const figs = await getMarketFigures([
      { label: "A", productId: 1, coordinate: "a" },
      { label: "B", productId: 1, coordinate: "b" },
    ]);
    assert.deepEqual(figs.map((f) => [f.label, f.value, f.changePct]), [["A", 190, -5], ["B", 110, 10]]);
    assert.match(figuresAsFacts(figs)[0], /^A: 190 in July 2026 .*down 5% .*Statistics Canada\.$/);
  } finally {
    globalThis.fetch = realFetch;
  }
});
