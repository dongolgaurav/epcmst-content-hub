import { test } from "node:test";
import assert from "node:assert/strict";
import { splitPerspective } from "./perspective";

test("moves the perspective section out of the main text", () => {
  const r = splitPerspective("First.\n\nSecond.\n\n## Our perspective\n\nThis matters for contractors.", "Our perspective");
  assert.equal(r.main, "First.\n\nSecond.");
  assert.equal(r.perspective, "This matters for contractors.");
});

test("keeps text that comes after the perspective section", () => {
  const r = splitPerspective("Intro.\n\n## Our perspective\n\nMine.\n\n## More\n\nExtra.", "Our perspective");
  assert.equal(r.perspective, "Mine.");
  assert.equal(r.main, "Intro.\n\n## More\n\nExtra.");
});

test("no perspective heading leaves the body alone", () => {
  const r = splitPerspective("Just text.\n\nMore text.", "Our perspective");
  assert.deepEqual(r, { main: "Just text.\n\nMore text.", perspective: null });
});

test("an empty perspective section counts as none", () => {
  const r = splitPerspective("Text.\n\n## Our perspective\n\n", "Our perspective");
  assert.deepEqual(r, { main: "Text.", perspective: null });
});

test("heading match ignores case and surrounding space", () => {
  const r = splitPerspective("Text.\n\n##   OUR PERSPECTIVE  \n\nNote.", "Our perspective");
  assert.equal(r.perspective, "Note.");
});

test("a plain line that only says the heading text is not a heading", () => {
  const r = splitPerspective("Our perspective\n\nNot a heading.", "Our perspective");
  assert.equal(r.perspective, null);
});

test("handles Windows line endings", () => {
  const r = splitPerspective("Text.\r\n\r\n## Our perspective\r\n\r\nNote.", "Our perspective");
  assert.equal(r.perspective, "Note.");
  assert.equal(r.main, "Text.");
});
