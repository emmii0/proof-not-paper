// shortcut: in-memory mock data layer, used only when Supabase is not configured. Data is lost on restart and not shared
// between serverless instances. lib/db.js picks this or lib/supabaseDb.js; both export the same functions.
import { randomUUID } from "node:crypto";

// Survive dev-server hot reloads.
const store = (globalThis.__pnpMockStore ??= { challenges: new Map(), submissions: new Map(), reviews: new Map() });

const publicChallenge = ({ employer_key_hash, ...rest }) => rest;

export async function createChallenge({ title, industry, instructions, expected_output, criteria, employer_key_hash }) {
  const now = new Date().toISOString();
  const row = {
    id: randomUUID(),
    title,
    industry,
    instructions,
    expected_output,
    rubric_criteria: criteria.map((label, i) => ({ id: `c${i + 1}`, label })),
    employer_key_hash,
    status: "published",
    published_at: now,
    created_at: now,
  };
  store.challenges.set(row.id, row);
  return { id: row.id };
}

export async function getPublishedChallenge(id) {
  const c = store.challenges.get(id);
  return c && c.status === "published" ? publicChallenge(c) : null;
}

export async function getEmployerKeyHash(id) {
  return store.challenges.get(id)?.employer_key_hash ?? null;
}

// Idempotent on id: a retried submit returns success without creating a duplicate.
export async function createSubmission({ id, challenge_id, candidate_label, response }) {
  if (store.submissions.has(id)) return { duplicate: true };
  store.submissions.set(id, {
    id,
    challenge_id,
    candidate_label: candidate_label || null,
    response,
    submitted_at: new Date().toISOString(),
  });
  return { duplicate: false };
}

export async function listSubmissions(challengeId) {
  return [...store.submissions.values()]
    .filter((s) => s.challenge_id === challengeId)
    .sort((a, b) => a.submitted_at.localeCompare(b.submitted_at))
    .map((s) => ({
      id: s.id,
      candidate_label: s.candidate_label,
      submitted_at: s.submitted_at,
      reviewed: store.reviews.has(s.id),
    }));
}

export async function getSubmission(challengeId, submissionId) {
  const s = store.submissions.get(submissionId);
  return s && s.challenge_id === challengeId ? s : null;
}

export async function getReview(submissionId) {
  return store.reviews.get(submissionId) ?? null;
}

export async function upsertReview({ submission_id, criterion_results, feedback }) {
  const existing = store.reviews.get(submission_id);
  const row = {
    id: existing?.id ?? randomUUID(),
    submission_id,
    criterion_results,
    feedback: feedback || null,
    reviewed_at: new Date().toISOString(),
  };
  store.reviews.set(submission_id, row);
  return row;
}
