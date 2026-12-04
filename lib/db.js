// shortcut: in-memory mock data layer for Phase 1. Data is lost on server restart and is not shared
// between serverless instances. Phase 2 replaces the internals with Supabase and keeps these function names.
import { randomUUID } from "node:crypto";
import { hashEmployerKey } from "./employerKey";
import { TEMPLATES } from "./templates";

export const IS_MOCK = true;

// Synthetic demo data so the employer screens have something to show.
export const DEMO = {
  challengeId: "5d6f1a52-3c1e-4b7e-9a51-2f0c7c1d9e01",
  employerKey: "demo-employer-key-not-secret",
};

function seed() {
  const t = TEMPLATES["late-order-reply"];
  const challenge = {
    id: DEMO.challengeId,
    title: t.title,
    industry: t.industry,
    instructions: t.instructions,
    expected_output: t.expected_output,
    rubric_criteria: t.criteria.map((label, i) => ({ id: `c${i + 1}`, label })),
    employer_key_hash: hashEmployerKey(DEMO.employerKey),
    status: "published",
    published_at: "2026-12-04T09:00:00.000Z",
    created_at: "2026-12-04T09:00:00.000Z",
  };
  const submissions = [
    {
      id: "9b2e4c10-7f3a-4d2b-8c61-0a1b2c3d4e01",
      challenge_id: DEMO.challengeId,
      candidate_label: "Ayesha R.",
      response:
        "Dear Mr. Farhan,\n\nI am very sorry your son's shoes arrived on Thursday instead of Monday. I understand he missed wearing them for the school event, and that is disappointing for both of you.\n\nThe delay happened at our courier's depot. That is not an excuse; we should have told you as soon as we knew.\n\nTo make this right, you can choose:\n1. A full return. We will collect the shoes and refund you within 3 working days.\n2. Keep the shoes and get 15% off your next order. I will send the code today.\n\nPlease reply with your choice and I will arrange it straight away.\n\nKind regards,\nAyesha\nCustomer Support",
      submitted_at: "2026-12-04T11:20:00.000Z",
    },
    {
      id: "9b2e4c10-7f3a-4d2b-8c61-0a1b2c3d4e02",
      challenge_id: DEMO.challengeId,
      candidate_label: "",
      response:
        "Hello sir, sorry for late delivery. Courier problem. We can give 15% discount next time or you can return. Tell us what you want. Thank you.",
      submitted_at: "2026-12-04T14:05:00.000Z",
    },
  ];
  return {
    challenges: new Map([[challenge.id, challenge]]),
    submissions: new Map(submissions.map((s) => [s.id, s])),
    reviews: new Map(),
  };
}

// Survive dev-server hot reloads.
const store = (globalThis.__pnpMockStore ??= seed());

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
