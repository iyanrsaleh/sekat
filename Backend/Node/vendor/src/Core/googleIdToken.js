import { createPublicKey, verify as cryptoVerify } from 'node:crypto';
import { HttpException } from './httpException.js';
import { cacheRemember } from './cache.js';

const CERTS_URL = 'https://www.googleapis.com/oauth2/v3/certs';

/**
 * Memeriksa ID token Google (RS256). Padanan App\Core\GoogleIdToken.
 * Lebih ringkas dari versi PHP: Node punya crypto.createPublicKey({format:
 * 'jwk'}) built-in, jadi tidak perlu rakit DER/PEM manual dari modulus/exponent
 * seperti PHP (yang tidak punya helper JWK->PEM bawaan).
 *
 * Memanggil jaringan sungguhan (googleapis.com) — TIDAK diuji end-to-end di
 * sesi ini (butuh client_id/credential asli dari alur login Google nyata).
 */
export async function verifyGoogleIdToken(jwt, clientId) {
  const parts = jwt.split('.');
  if (parts.length !== 3) throw new HttpException(401, 'INVALID_GOOGLE_TOKEN', 'Token Google tidak valid');

  const [headerPart, payloadPart, signaturePart] = parts;
  const header = safeJson(base64UrlDecode(headerPart));
  const payload = safeJson(base64UrlDecode(payloadPart));

  if (!header || !payload || header.alg !== 'RS256') {
    throw new HttpException(401, 'INVALID_GOOGLE_TOKEN', 'Token Google tidak valid');
  }

  const jwk = (await certificates())[header.kid];
  if (!jwk) throw new HttpException(401, 'INVALID_GOOGLE_TOKEN', 'Token Google tidak valid');

  const publicKey = createPublicKey({ key: jwk, format: 'jwk' });
  const signature = base64UrlDecodeBuffer(signaturePart);
  const verified = cryptoVerify('RSA-SHA256', Buffer.from(`${headerPart}.${payloadPart}`), publicKey, signature);

  if (!verified) throw new HttpException(401, 'INVALID_GOOGLE_TOKEN', 'Token Google tidak valid');

  if (payload.iss !== 'accounts.google.com' && payload.iss !== 'https://accounts.google.com') {
    throw new HttpException(401, 'INVALID_GOOGLE_TOKEN', 'Token Google tidak valid');
  }

  const audiences = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
  if (!audiences.includes(clientId)) {
    throw new HttpException(401, 'INVALID_GOOGLE_TOKEN', 'Token Google tidak untuk aplikasi ini');
  }

  if ((payload.exp ?? 0) < Math.floor(Date.now() / 1000)) {
    throw new HttpException(401, 'INVALID_GOOGLE_TOKEN', 'Token Google kedaluwarsa');
  }

  const email = String(payload.email ?? '').toLowerCase().trim();
  const emailOk = payload.email_verified === true || payload.email_verified === 'true';

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !emailOk) {
    throw new HttpException(401, 'INVALID_GOOGLE_TOKEN', 'Email Google tidak terverifikasi');
  }

  let name = String(payload.name ?? '').trim() || email;
  if (name.length > 120) name = name.slice(0, 120);

  return { email, name };
}

async function certificates() {
  return cacheRemember('google', 'certs', 3600, async () => {
    const response = await fetch(CERTS_URL);
    if (!response.ok) throw new HttpException(503, 'GOOGLE_UNAVAILABLE', 'Kunci Google tidak dapat diambil');
    const decoded = await response.json();
    const keys = {};
    for (const jwk of decoded.keys ?? []) {
      if (jwk.kty === 'RSA' && jwk.kid && jwk.n && jwk.e) keys[jwk.kid] = jwk;
    }
    if (Object.keys(keys).length === 0) {
      throw new HttpException(503, 'GOOGLE_UNAVAILABLE', 'Kunci Google tidak dapat diambil');
    }
    return keys;
  });
}

function base64UrlDecode(value) {
  return base64UrlDecodeBuffer(value).toString('utf8');
}

function base64UrlDecodeBuffer(value) {
  return Buffer.from(value.replace(/-/g, '+').replace(/_/g, '/'), 'base64');
}

function safeJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
