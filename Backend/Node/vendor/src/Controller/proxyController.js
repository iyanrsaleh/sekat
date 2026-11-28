import { Response } from '../Core/response.js';

const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD'];

/** Proxy: /api/{alias}/{path} diteruskan ke URL tujuan. Alias tidak pernah membocorkan host tujuan. Padanan App\Controller\ProxyController. */
export class ProxyController {
  #aliases;
  #upstreams;
  #client;

  constructor(aliases, upstreams, client) {
    this.#aliases = aliases;
    this.#upstreams = upstreams;
    this.#client = client;
  }

  async dispatch(params, request) {
    const alias = String(params.alias ?? '');
    const path = String(params.path ?? '');
    const method = request.method();

    if (method === 'OPTIONS') return Response.noContent();
    if (!METHODS.includes(method)) return Response.document({ error: 'method_not_allowed', hint: 'metode tidak didukung' }, 405);
    if (!this.#aliases.includes(alias)) return Response.document({ error: 'not_found', hint: 'alias tidak ada' }, 404);
    if (path.includes('..')) return Response.document({ error: 'bad_request', hint: 'path tidak sah' }, 400);

    const upstream = this.#upstreams[alias];
    if (!upstream || !isValidUrl(upstream)) return Response.document({ error: 'driver_unavailable', hint: 'tujuan tidak tersedia' }, 503);

    let target = upstream.replace(/\/+$/, '') + '/' + path.replace(/^\/+/, '');
    const query = request.queryAll();
    if (Object.keys(query).length > 0) {
      target += (target.includes('?') ? '&' : '?') + new URLSearchParams(query).toString();
    }

    const headers = this.#forwardHeaders(request);

    let result;
    try {
      result = await this.#client.forward(method, target, headers, request.rawBody());
    } catch {
      return Response.document({ error: 'bad_gateway', hint: 'mesin tujuan tidak menjawab' }, 502);
    }

    return Response.raw(result.body, result.status, { 'Content-Type': result.contentType ?? 'application/octet-stream' });
  }

  /** Meneruskan header yang relevan. Authorization TIDAK diteruskan. */
  #forwardHeaders(request) {
    const headers = {};
    for (const name of ['Accept', 'Content-Type', 'User-Agent']) {
      const value = request.header(name);
      if (value) headers[name] = value;
    }
    return headers;
  }
}

function isValidUrl(value) {
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}
