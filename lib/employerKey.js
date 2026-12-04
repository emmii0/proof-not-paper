import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

// The key is 256 random bits, so a fast hash is enough (it is not a guessable password).
export const generateEmployerKey = () => randomBytes(32).toString("base64url");

export const hashEmployerKey = (key) => createHash("sha256").update(key).digest("hex");

export function verifyEmployerKey(key, storedHash) {
  if (typeof key !== "string" || !key || typeof storedHash !== "string") return false;
  const a = Buffer.from(hashEmployerKey(key), "hex");
  const b = Buffer.from(storedHash, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}
