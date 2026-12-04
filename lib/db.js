import "server-only";
import * as mock from "./mockDb";
import * as supabase from "./supabaseDb";

// Real database when both server-only variables are set; otherwise the clearly labelled in-memory demo store.
export const IS_MOCK = !(process.env.SUPABASE_URL && process.env.SUPABASE_SECRET_KEY);
export { DEMO } from "./mockDb";

const impl = IS_MOCK ? mock : supabase;

export const createChallenge = (input) => impl.createChallenge(input);
export const getPublishedChallenge = (id) => impl.getPublishedChallenge(id);
export const getEmployerKeyHash = (id) => impl.getEmployerKeyHash(id);
export const createSubmission = (input) => impl.createSubmission(input);
export const listSubmissions = (challengeId) => impl.listSubmissions(challengeId);
export const getSubmission = (challengeId, submissionId) => impl.getSubmission(challengeId, submissionId);
export const getReview = (submissionId) => impl.getReview(submissionId);
export const upsertReview = (input) => impl.upsertReview(input);
