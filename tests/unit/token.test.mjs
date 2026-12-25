import assert from "node:assert/strict";
import { test } from "node:test";
import { generateEmployerKey, hashEmployerKey, verifyEmployerKey } from "../../lib/employerKey.js";

const key = generateEmployerKey();
const hash = hashEmployerKey(key);

test("keys are long and random", () => {
  assert.ok(key.length >= 43);
  assert.notEqual(generateEmployerKey(), key);
});

test("only the right key verifies", () => {
  assert.equal(verifyEmployerKey(key, hash), true);
  for (const wrong of [key + "x", "", undefined, null, ["x", key]]) assert.equal(verifyEmployerKey(wrong, hash), false);
});

test("a missing or malformed hash is refused without throwing", () => {
  assert.equal(verifyEmployerKey(key, null), false);
  assert.equal(verifyEmployerKey(key, "abc"), false);
});
