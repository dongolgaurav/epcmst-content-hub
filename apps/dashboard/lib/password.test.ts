import { test } from "node:test";
import assert from "node:assert/strict";
import { MIN_PASSWORD_LENGTH, checkNewPassword } from "./password";

test("accepts a password of the minimum length", () => {
  assert.equal(checkNewPassword("a".repeat(MIN_PASSWORD_LENGTH)), null);
});

test("refuses a password that is too short", () => {
  assert.match(checkNewPassword("a".repeat(MIN_PASSWORD_LENGTH - 1)) ?? "", /at least/);
});

test("refuses two passwords that do not match", () => {
  assert.match(checkNewPassword("long-enough-1", "long-enough-2") ?? "", /do not match/);
});

test("accepts two matching passwords", () => {
  assert.equal(checkNewPassword("long-enough-1", "long-enough-1"), null);
});

test("without a confirmation, only the length is checked", () => {
  assert.equal(checkNewPassword("long-enough-1"), null);
});
