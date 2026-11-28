import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCallback);
const KEY_LENGTH = 64;

/**
 * Hash password dengan scrypt (node:crypto built-in) — BUKAN bcrypt seperti
 * password_hash() di PHP. Node tidak punya bcrypt bawaan, dan menambah
 * dependency npm cuma untuk ini bertentangan dengan prinsip minimal proyek
 * ini (satu-satunya dependency di sini adalah mysql2, yang genuinely tidak
 * terhindarkan). scrypt juga password-hashing KDF yang diakui aman (RFC 7914).
 *
 * Ini TIDAK membuat hash yang kompatibel dengan tabel `users` versi PHP —
 * tidak masalah, backend ini punya database sendiri yang terpisah.
 */
export async function hash(password) {
  const salt = randomBytes(16);
  const derived = await scrypt(password, salt, KEY_LENGTH);
  return `scrypt$${salt.toString('hex')}$${derived.toString('hex')}`;
}

export async function verify(stored, password) {
  const parts = stored.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const salt = Buffer.from(parts[1], 'hex');
  const expected = Buffer.from(parts[2], 'hex');
  const derived = await scrypt(password, salt, expected.length);
  return timingSafeEqual(derived, expected);
}
