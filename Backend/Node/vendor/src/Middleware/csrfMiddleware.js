import { timingSafeEqual } from 'node:crypto';
import { HttpException } from '../Core/httpException.js';

const COOKIE = 'XSRF-TOKEN';
const HEADER = 'X-XSRF-TOKEN';

/**
 * Perlindungan CSRF double-submit. Berlaku hanya bila klien memakai cookie;
 * request dengan Bearer token dilewati (tidak rawan CSRF). Padanan
 * App\Middleware\CsrfMiddleware.
 */
export class CsrfMiddleware {
  async handle(request) {
    if (request.bearerToken() !== null) return null;

    const cookie = request.cookie(COOKIE);
    const header = request.header(HEADER);

    if (!cookie) return null;

    if (!header || !safeEqual(cookie, header)) {
      throw new HttpException(403, 'TOKEN_MISMATCH', 'Token CSRF tidak cocok');
    }

    return null;
  }
}

function safeEqual(a, b) {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
}
