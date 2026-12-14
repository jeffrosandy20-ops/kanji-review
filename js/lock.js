// Light password lock. Keeps casual visitors out; it is NOT real security
// (the code and this hash are public). Only the SHA-256 of the password is stored.
// To change the password: node -p "require('crypto').createHash('sha256').update('newpass').digest('hex')"
export const PASSWORD_HASH = '1abe8f5aca6045c7844a07b0e09fb57039cb2c5923de729dfce9d07f28624971';
const UNLOCK_KEY = 'kanjiReview.unlocked';

export async function hashPassword(text) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, '0')).join('');
}

// Phones auto-capitalize and add spaces, so compare trimmed lowercase.
export async function checkPassword(input) {
  const clean = String(input ?? '').trim().toLowerCase();
  if (!clean) return false;
  return (await hashPassword(clean)) === PASSWORD_HASH;
}

// The stored value is the hash, so changing the password locks every device again.
export function isUnlocked(storage) {
  try { return storage.getItem(UNLOCK_KEY) === PASSWORD_HASH; } catch { return false; }
}

export function rememberUnlock(storage) {
  try { storage.setItem(UNLOCK_KEY, PASSWORD_HASH); } catch { /* unlocks for this visit only */ }
}
