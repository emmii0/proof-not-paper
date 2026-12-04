// Shared limits and validators. The client uses them for friendly messages; the server re-runs them as the authority.
export const LIMITS = {
  title: 120,
  industry: 80,
  instructions: 4000,
  expected_output: 1000,
  criterion: 200,
  candidate_label: 80,
  response: 10000,
  comment: 500,
  feedback: 2000,
};

export const RESULT_OPTIONS = [
  { value: "meets", label: "Meets the criterion" },
  { value: "partial", label: "Partially meets the criterion" },
  { value: "needs_evidence", label: "Needs further evidence" },
];

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (v) => typeof v === "string" && UUID_RE.test(v);

const str = (v) => (typeof v === "string" ? v.trim() : "");

function required(errors, field, value, max, name) {
  if (!value) errors.push({ field, message: `Enter ${name}.` });
  else if (value.length > max) errors.push({ field, message: `${capital(name)} must be ${max} characters or fewer.` });
}
const capital = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// Returns { value, errors } where value is the cleaned challenge.
export function validateChallenge(input) {
  const value = {
    title: str(input?.title),
    industry: str(input?.industry),
    instructions: str(input?.instructions),
    expected_output: str(input?.expected_output),
    criteria: Array.isArray(input?.criteria) ? input.criteria.map(str) : [],
  };
  const errors = [];
  required(errors, "title", value.title, LIMITS.title, "a title");
  required(errors, "industry", value.industry, LIMITS.industry, "the industry or role");
  required(errors, "instructions", value.instructions, LIMITS.instructions, "the instructions");
  required(errors, "expected_output", value.expected_output, LIMITS.expected_output, "the expected output");
  if (value.criteria.length < 3 || value.criteria.length > 4) {
    errors.push({ field: "criterion-0", message: "Use 3 or 4 criteria." });
  }
  value.criteria.forEach((c, i) =>
    required(errors, `criterion-${i}`, c, LIMITS.criterion, `criterion ${i + 1}`)
  );
  return { value, errors };
}

export function validateSubmission(input) {
  const value = {
    candidate_label: str(input?.candidate_label),
    response: str(input?.response),
  };
  const errors = [];
  if (value.candidate_label.length > LIMITS.candidate_label) {
    errors.push({ field: "candidate_label", message: `Name or reference must be ${LIMITS.candidate_label} characters or fewer.` });
  }
  required(errors, "response", value.response, LIMITS.response, "your answer");
  return { value, errors };
}

// criterionIds: the ids from the challenge's rubric. Unassessed criteria are allowed.
export function validateReview(input, criterionIds) {
  const results = {};
  const errors = [];
  const allowed = new Set(RESULT_OPTIONS.map((o) => o.value));
  for (const id of criterionIds) {
    const r = input?.criterion_results?.[id] || {};
    const result = allowed.has(r.result) ? r.result : null;
    const comment = str(r.comment);
    if (comment.length > LIMITS.comment) {
      errors.push({ field: `comment-${id}`, message: `Comments must be ${LIMITS.comment} characters or fewer.` });
    }
    results[id] = { result, comment };
  }
  const feedback = str(input?.feedback);
  if (feedback.length > LIMITS.feedback) {
    errors.push({ field: "feedback", message: `Overall feedback must be ${LIMITS.feedback} characters or fewer.` });
  }
  return { value: { criterion_results: results, feedback }, errors };
}
