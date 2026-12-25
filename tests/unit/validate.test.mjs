import assert from "node:assert/strict";
import { test } from "node:test";
import { isUuid, validateChallenge, validateReview, validateSubmission } from "../../lib/validate.js";

const ok = { title: "T", industry: "I", instructions: "Do it", expected_output: "Text", criteria: ["a", "b", "c"] };
const fields = (input) => validateChallenge(input).errors.map((e) => e.field);

test("isUuid accepts only uuids", () => {
  assert.equal(isUuid("5d6f1a52-3c1e-4b7e-9a51-2f0c7c1d9e01"), true);
  assert.equal(isUuid("test"), false);
  assert.equal(isUuid(["5d6f1a52-3c1e-4b7e-9a51-2f0c7c1d9e01"]), false);
});

test("a challenge needs every field and 3 or 4 criteria", () => {
  assert.deepEqual(fields(ok), []);
  assert.deepEqual(fields({ ...ok, criteria: ["a", "b"] }), ["criterion-0"]);
  assert.deepEqual(fields({ ...ok, criteria: ["a", "b", "c", "d", "e"] }), ["criterion-0"]);
  assert.deepEqual(fields({ ...ok, title: "   " }), ["title"]);
  assert.deepEqual(fields({ ...ok, title: "x".repeat(121) }), ["title"]);
  assert.ok(fields(undefined).length > 0);
});

test("a submission needs an answer but not a name", () => {
  assert.equal(validateSubmission({ response: "" }).errors[0].field, "response");
  assert.deepEqual(validateSubmission({ response: "hi", candidate_label: "" }).errors, []);
});

test("a review drops unknown criteria and invalid results", () => {
  const input = { criterion_results: { c1: { result: "meets" }, c2: { result: "hacked" }, c9: { result: "meets" } } };
  const { criterion_results } = validateReview(input, ["c1", "c2"]).value;
  assert.deepEqual(Object.keys(criterion_results), ["c1", "c2"]);
  assert.equal(criterion_results.c1.result, "meets");
  assert.equal(criterion_results.c2.result, null);
});
