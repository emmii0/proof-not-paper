// Run: npm run selfcheck. Checks the employer-key and validation logic without a browser or database.
import assert from "node:assert/strict";
import { generateEmployerKey, hashEmployerKey, verifyEmployerKey } from "../lib/employerKey.js";
import { isUuid, validateChallenge, validateReview, validateSubmission } from "../lib/validate.js";

const key = generateEmployerKey();
const hash = hashEmployerKey(key);
assert.ok(key.length >= 43, "key has 256 bits");
assert.notEqual(generateEmployerKey(), key, "keys are random");
assert.equal(verifyEmployerKey(key, hash), true);
assert.equal(verifyEmployerKey(key + "x", hash), false);
assert.equal(verifyEmployerKey("", hash), false);
assert.equal(verifyEmployerKey(undefined, hash), false);
assert.equal(verifyEmployerKey(key, null), false);
assert.equal(verifyEmployerKey(key, "abc"), false, "malformed hash does not throw");

assert.equal(isUuid("5d6f1a52-3c1e-4b7e-9a51-2f0c7c1d9e01"), true);
assert.equal(isUuid("test"), false);

const ok = { title: "T", industry: "I", instructions: "Do it", expected_output: "Text", criteria: ["a", "b", "c"] };
assert.equal(validateChallenge(ok).errors.length, 0);
assert.ok(validateChallenge({ ...ok, criteria: ["a", "b"] }).errors.length > 0, "needs 3 criteria");
assert.ok(validateChallenge({ ...ok, criteria: ["a", "b", "c", "d", "e"] }).errors.length > 0, "max 4 criteria");
assert.ok(validateChallenge({ ...ok, title: "   " }).errors.some((e) => e.field === "title"), "blank title rejected");
assert.ok(validateChallenge({ ...ok, title: "x".repeat(121) }).errors.length > 0, "title length limit");

assert.ok(validateSubmission({ response: "" }).errors.length > 0, "empty answer rejected");
assert.equal(validateSubmission({ response: "hi", candidate_label: "" }).errors.length, 0, "label optional");

const r = validateReview({ criterion_results: { c1: { result: "meets" }, c2: { result: "hacked" }, c9: { result: "meets" } } }, ["c1", "c2"]);
assert.deepEqual(Object.keys(r.value.criterion_results), ["c1", "c2"], "unknown criteria dropped");
assert.equal(r.value.criterion_results.c2.result, null, "invalid result value dropped");

console.log("selfcheck: all assertions passed");
