import { HttpException } from '../Core/httpException.js';

/** Membaca header "Authorization: Bearer <token>". Padanan App\Middleware\AuthMiddleware. */
export class AuthMiddleware {
  #tokens;

  constructor(tokens) {
    this.#tokens = tokens;
  }

  async handle(request) {
    const token = request.bearerToken();
    if (token === null) throw new HttpException(401, 'UNAUTHORIZED', 'Token tidak ditemukan');

    const user = await this.#tokens.findUserByAccessToken(token);
    if (user === null) throw new HttpException(401, 'UNAUTHORIZED', 'Token tidak valid atau kedaluwarsa');

    request.setAttribute('user', user);
    request.setAttribute('token', token);
    return null;
  }
}
