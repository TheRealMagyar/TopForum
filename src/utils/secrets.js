import bcrypt from "bcryptjs";

export const BCRYPT_ROUNDS = 12;

export function isBcryptHash(value) {
  return typeof value === "string" && /^\$2[aby]\$\d{2}\$/.test(value);
}

export function hashSecret(value) {
  return bcrypt.hash(value, BCRYPT_ROUNDS);
}

export function verifySecret(plaintext, stored) {
  if (stored == null || plaintext == null) return Promise.resolve(false);
  if (isBcryptHash(stored)) return bcrypt.compare(String(plaintext), stored);
  return Promise.resolve(String(plaintext) === String(stored));
}

// Legacy plaintext keys still match. A successful match rewrites them as a bcrypt hash.
export async function verifyAndUpgradeApiKey(user, plaintext) {
  const ok = await verifySecret(plaintext, user?.apiKey);
  if (!ok) return false;
  if (!isBcryptHash(user.apiKey)) {
    user.apiKey = await hashSecret(plaintext);
    await user.save();
  }
  return true;
}
