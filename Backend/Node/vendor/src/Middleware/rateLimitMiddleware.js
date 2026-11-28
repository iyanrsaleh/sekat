import { HttpException } from '../Core/httpException.js';

/** Membatasi jumlah request per IP + path. Padanan App\Middleware\RateLimitMiddleware. */
export class RateLimitMiddleware {
  #limiter;
  #max;
  #windowSeconds;

  constructor(limiter, max = 10, windowSeconds = 60) {
    this.#limiter = limiter;
    this.#max = max;
    this.#windowSeconds = windowSeconds;
  }

  async handle(request) {
    const key = `${request.remoteAddr}|${request.path()}`;
    if (!this.#limiter.allow(key, this.#max, this.#windowSeconds)) {
      throw new HttpException(429, 'TOO_MANY_REQUESTS', `Terlalu banyak percobaan. Coba lagi dalam ${this.#windowSeconds} detik.`);
    }
    return null;
  }
}
