import { HttpException } from '../Core/httpException.js';

/**
 * Menerima Bearer dari token API (bukan user). Menuntut grant tertentu.
 * Padanan App\Middleware\ApiTokenMiddleware.
 */
export class ApiTokenMiddleware {
  #tokens;
  #kind;
  #resource;

  constructor(tokens, kind = 'api', resource = '') {
    this.#tokens = tokens;
    this.#kind = kind;
    this.#resource = resource;
  }

  async handle(request) {
    const secret = request.bearerToken();
    if (secret === null) throw new HttpException(401, 'UNAUTHORIZED', 'Token tidak ditemukan');

    const name = await this.#tokens.valid(secret);
    if (name === null) throw new HttpException(401, 'UNAUTHORIZED', 'Token tidak valid atau kedaluwarsa');

    if (this.#resource !== '' && !(await this.#tokens.hasGrant(name, this.#kind, this.#resource))) {
      throw new HttpException(403, 'FORBIDDEN', 'Token tidak punya hak untuk resource ini');
    }

    request.setAttribute('client', name);
    return null;
  }
}
