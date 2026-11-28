import { Response } from '../Core/response.js';

/**
 * Satu sakelar menutup pembacaan API situs dari luar. Halaman situs tetap
 * boleh mengambil data lewat fetch; token API valid juga lolos. Padanan
 * App\Middleware\PublicReadGate.
 */
export class PublicReadGate {
  #settings;
  #tokens;

  constructor(settings, tokens) {
    this.#settings = settings;
    this.#tokens = tokens;
  }

  async handle(request) {
    let closed = await this.#settings.publicApiLock();

    if (closed === null) {
      closed = false;
      await this.#settings.savePublicApiLock(false);
    }

    if (!closed) return null;

    const secret = request.bearerToken();
    const name = secret !== null ? await this.#tokens.valid(secret) : null;

    if (name !== null) {
      request.setAttribute('client', name);
      return null;
    }

    if (this.#pageFetch(request)) return null;

    return Response.error('UNAUTHORIZED', 'API situs tertutup dari luar', 401).withHeader('Cache-Control', 'no-store');
  }

  #pageFetch(request) {
    const dest = (request.header('Sec-Fetch-Dest') ?? '').toLowerCase();
    const mode = (request.header('Sec-Fetch-Mode') ?? '').toLowerCase();
    const site = (request.header('Sec-Fetch-Site') ?? '').toLowerCase();

    if (dest === 'document' || mode === 'navigate') return false;
    if (site === 'same-origin' || site === 'same-site') return true;

    return this.#fromThisHost(request);
  }

  #fromThisHost(request) {
    const host = (request.header('Host') ?? '').toLowerCase().trim();
    if (host === '') return false;

    for (const name of ['Referer', 'Origin']) {
      const value = (request.header(name) ?? '').trim();
      if (value === '') continue;

      let parsed;
      try {
        parsed = new URL(value);
      } catch {
        continue;
      }

      const origin = parsed.hostname.toLowerCase();
      const port = parsed.port ? `:${parsed.port}` : '';

      if (origin + port === host || origin === host) return true;
    }

    return false;
  }
}
