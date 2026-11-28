import { Response } from './response.js';
import { HttpException } from './httpException.js';

/**
 * Padanan App\Core\Router. Beda dari PHP: handler di sini selalu dipanggil
 * sebagai handler(params, request) — tidak perlu reflection arity seperti
 * PHP, JS tidak keberatan argumen yang tidak dipakai.
 */
export class Router {
  #routes = [];

  get(pattern, handler, middleware = []) { return this.add('GET', pattern, handler, middleware); }
  post(pattern, handler, middleware = []) { return this.add('POST', pattern, handler, middleware); }
  put(pattern, handler, middleware = []) { return this.add('PUT', pattern, handler, middleware); }
  patch(pattern, handler, middleware = []) { return this.add('PATCH', pattern, handler, middleware); }
  delete(pattern, handler, middleware = []) { return this.add('DELETE', pattern, handler, middleware); }
  any(pattern, handler, middleware = []) { return this.add('*', pattern, handler, middleware); }

  add(method, pattern, handler, middleware = []) {
    this.#routes.push({
      method: method.toUpperCase(),
      pattern,
      regex: compile(pattern),
      handler,
      middleware,
    });
    return this;
  }

  async dispatch(request) {
    const allowed = [];

    for (const route of this.#routes) {
      const match = route.regex.exec(request.path());
      if (!match) continue;

      if (route.method !== '*' && route.method !== request.method()) {
        allowed.push(route.method);
        continue;
      }

      const params = match.groups ?? {};

      for (const middleware of route.middleware) {
        const response = await middleware.handle(request);
        if (response instanceof Response) return response;
      }

      return this.#invoke(route.handler, params, request);
    }

    if (allowed.length > 0) {
      return Response.error('METHOD_NOT_ALLOWED', `Metode ${request.method()} tidak didukung untuk endpoint ini`, 405);
    }

    return Response.error('NOT_FOUND', 'Endpoint tidak ditemukan', 404);
  }

  async #invoke(handler, params, request) {
    let result;

    if (Array.isArray(handler)) {
      const [target, method] = handler;
      if (target === null || target === undefined) {
        throw new HttpException(500, 'CONTROLLER_NOT_FOUND', 'Controller tidak ditemukan');
      }
      const fn = target[method];
      if (typeof fn !== 'function') {
        throw new HttpException(500, 'ACTION_NOT_FOUND', `Action tidak ditemukan: ${method}`);
      }
      result = await fn.call(target, params, request);
    } else {
      result = await handler(params, request);
    }

    if (result instanceof Response) return result;
    if (result === null || result === undefined) return Response.json(null);
    return Response.json(result);
  }
}

/**
 * Format `{nama}` menangkap satu segmen, `{nama:regex}` menangkap dengan pola
 * khusus (`{path:.*}` sisa path). Padanan Router::compile().
 */
function compile(pattern) {
  const regexSource = pattern.replace(/\{([a-zA-Z_][a-zA-Z0-9_]*)(?::([^}]+))?\}/g, (_, name, sub) => {
    const inner = sub ?? '[^/]+';
    return `(?<${name}>${inner})`;
  });
  return new RegExp('^' + regexSource + '$');
}
