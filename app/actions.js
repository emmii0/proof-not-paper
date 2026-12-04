"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createChallenge, createSubmission, getSubmission, upsertReview } from "@/lib/db";
import { generateEmployerKey, hashEmployerKey } from "@/lib/employerKey";
import { getChallengeForCandidate, getChallengeForEmployer } from "@/lib/access";
import { isUuid, validateChallenge, validateReview, validateSubmission } from "@/lib/validate";

const FAILED = "Something went wrong and nothing was saved. Your work is still here; try again.";

export async function publishChallenge(input) {
  const { value, errors } = validateChallenge(input);
  if (errors.length) return { errors };

  const key = generateEmployerKey();
  let id;
  try {
    ({ id } = await createChallenge({ ...value, employer_key_hash: hashEmployerKey(key) }));
  } catch {
    return { formError: FAILED };
  }
  // The plain key is handed to the "published" page once, via a short-lived cookie, and never stored.
  (await cookies()).set(`pnp_key_${id}`, key, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: `/published/${id}`,
    maxAge: 600,
  });
  redirect(`/published/${id}`);
}

export async function submitResponse(input) {
  const challenge = await getChallengeForCandidate(input?.challengeId);
  if (!challenge) return { formError: "This challenge is no longer accepting answers." };
  if (!isUuid(input?.id)) return { formError: FAILED };

  const { value, errors } = validateSubmission(input);
  if (errors.length) return { errors };
  try {
    await createSubmission({ id: input.id, challenge_id: challenge.id, ...value });
  } catch {
    return { formError: FAILED };
  }
  return { ok: true };
}

export async function saveReview(input) {
  const challenge = await getChallengeForEmployer(input?.challengeId, input?.key);
  const submission =
    challenge && isUuid(input?.submissionId) ? await getSubmission(challenge.id, input.submissionId) : null;
  if (!submission) return { formError: "This employer link isn't valid. Use the full link you saved when you published the challenge." };

  const { value, errors } = validateReview(input, challenge.rubric_criteria.map((c) => c.id));
  if (errors.length) return { errors };
  try {
    const row = await upsertReview({ submission_id: submission.id, ...value });
    return { ok: true, reviewed_at: row.reviewed_at };
  } catch {
    return { formError: FAILED };
  }
}
