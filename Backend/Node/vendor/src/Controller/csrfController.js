import { randomBytes } from 'node:crypto';
import { Response } from '../Core/response.js';
import { serializeCookie } from '../Core/request.js';

/** Mengeluarkan token CSRF (double-submit) dan menyimpannya di cookie. Padanan App\Controller\CsrfController. */
export class CsrfController {
  async token(params, request) {
    const token = randomBytes(16).toString('hex');
    const cookie = serializeCookie('XSRF-TOKEN', token, {
      path: '/',
      secure: request.https(),
      httpOnly: false,
      sameSite: 'Lax',
    });

    return Response.json({ token }).withCookie(cookie);
  }
}
