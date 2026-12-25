import "server-only";
import { createClient } from "@supabase/supabase-js";

// Columns that are safe to send to candidates (never employer_key_hash).
const PUBLIC_COLUMNS = "id, title, industry, instructions, expected_output, rubric_criteria, status, published_at, created_at";

let client;
function db() {
  // The secret key bypasses RLS, so it must only ever be read here, on the server.
  client ??= createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    // Fail fast: the default retries keep people waiting about 8 seconds when the database is down.
    db: { timeout: 5000, retry: false },
  });
  return client;
}

// Log only the error code and message (never keys or row data); callers show a generic message.
function fail(op, error) {
  console.error(`[db] ${op} failed: ${error.code ?? ""} ${error.message ?? ""}`.trim());
  throw new Error(`Database ${op} failed`);
}

export async function createChallenge({ title, industry, instructions, expected_output, criteria, employer_key_hash }) {
  const { data, error } = await db()
    .from("challenges")
    .insert({
      title,
      industry,
      instructions,
      expected_output,
      rubric_criteria: criteria.map((label, i) => ({ id: `c${i + 1}`, label })),
      employer_key_hash,
      status: "published",
      published_at: new Date().toISOString(),
    })
    .select("id")
    .single();
  if (error) fail("createChallenge", error);
  return { id: data.id };
}

export async function getPublishedChallenge(id) {
  const { data, error } = await db()
    .from("challenges")
    .select(PUBLIC_COLUMNS)
    .eq("id", id)
    .eq("status", "published")
    .maybeSingle();
  if (error) fail("getPublishedChallenge", error);
  return data;
}

export async function getEmployerKeyHash(id) {
  const { data, error } = await db().from("challenges").select("employer_key_hash").eq("id", id).maybeSingle();
  if (error) fail("getEmployerKeyHash", error);
  return data?.employer_key_hash ?? null;
}

// Idempotent on id: a retried submit hits the primary key and is treated as success.
export async function createSubmission({ id, challenge_id, candidate_label, response }) {
  const { error } = await db()
    .from("submissions")
    .insert({ id, challenge_id, candidate_label: candidate_label || null, response });
  if (error?.code === "23505") return { duplicate: true };
  if (error) fail("createSubmission", error);
  return { duplicate: false };
}

export async function listSubmissions(challengeId) {
  const { data, error } = await db()
    .from("submissions")
    .select("id, candidate_label, submitted_at, reviews(id)")
    .eq("challenge_id", challengeId)
    .order("submitted_at", { ascending: true });
  if (error) fail("listSubmissions", error);
  return data.map(({ reviews, ...s }) => ({
    ...s,
    // One-to-one embeds come back as an object; guard for an array too.
    reviewed: Array.isArray(reviews) ? reviews.length > 0 : Boolean(reviews),
  }));
}

export async function getSubmission(challengeId, submissionId) {
  const { data, error } = await db()
    .from("submissions")
    .select("id, challenge_id, candidate_label, response, submitted_at")
    .eq("id", submissionId)
    .eq("challenge_id", challengeId)
    .maybeSingle();
  if (error) fail("getSubmission", error);
  return data;
}

export async function getReview(submissionId) {
  const { data, error } = await db()
    .from("reviews")
    .select("id, submission_id, criterion_results, feedback, reviewed_at")
    .eq("submission_id", submissionId)
    .maybeSingle();
  if (error) fail("getReview", error);
  return data;
}

export async function upsertReview({ submission_id, criterion_results, feedback }) {
  const { data, error } = await db()
    .from("reviews")
    .upsert(
      { submission_id, criterion_results, feedback: feedback || null, reviewed_at: new Date().toISOString() },
      { onConflict: "submission_id" }
    )
    .select("id, submission_id, criterion_results, feedback, reviewed_at")
    .single();
  if (error) fail("upsertReview", error);
  return data;
}
