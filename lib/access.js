import { getEmployerKeyHash, getPublishedChallenge } from "./db";
import { verifyEmployerKey } from "./employerKey";
import { isUuid } from "./validate";

// Returns the challenge only if the employer key matches its stored hash; otherwise null.
export async function getChallengeForEmployer(challengeId, key) {
  if (!isUuid(challengeId)) return null;
  const hash = await getEmployerKeyHash(challengeId);
  if (!verifyEmployerKey(key, hash)) return null;
  return getPublishedChallenge(challengeId);
}

export async function getChallengeForCandidate(challengeId) {
  return isUuid(challengeId) ? getPublishedChallenge(challengeId) : null;
}
