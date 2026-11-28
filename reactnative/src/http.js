export class HttpError extends Error {
  constructor(message, { status = 0, data = null, url = '', response = null, cause = null } = {}) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.data = data;
    this.url = url;
    this.response = response;
    this.cause = cause;
  }
}

function buildQuery(query) {
  if (!query) return '';
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null) continue;
    if (Array.isArray(value)) value.forEach((item) => params.append(key, String(item)));
    else params.append(key, String(value));
  }
  const text = params.toString();
  return text ? `?${text}` : '';
}

async function parseBody(response) {
  if (response.status === 204) return null;
  const type = response.headers?.get?.('content-type') ?? '';
  if (type.includes('application/json')) {
    try {
      return await response.json();
    } catch {
      return null;
    }
  }
  if (typeof response.text !== 'function') return null;
  const text = await response.text();
  return text === '' ? null : text;
}

/**
 * Klien HTTP kecil di atas fetch: JSON otomatis, query builder, timeout,
 * bearer token, dan hook request/response/error. `fetch` global tersedia di
 * React Native, tidak perlu polyfill.
 */
export function createHttp({
  baseURL = '',
  headers = {},
  timeout = 15000,
  token = null,
  fetch: fetchImpl = null
} = {}) {
  const baseHeaders = { ...headers };
  const requestHooks = [];
  const responseHooks = [];
  const errorHooks = [];
  let bearer = token;

  const resolveUrl = (path, query) => {
    const target = /^https?:\/\//i.test(path) ? path : `${baseURL}${path}`;
    return `${target}${buildQuery(query)}`;
  };

  const resolveFetch = () => {
    if (fetchImpl) return (input, init) => fetchImpl(input, init);
    const globalFetch = globalThis.fetch;
    if (typeof globalFetch !== 'function') throw new TypeError('fetch() tidak tersedia; kirim opsi `fetch`');
    return (input, init) => globalFetch(input, init);
  };

  async function request(method, path, { body = undefined, query = null, headers: extra = {}, signal = null, timeout: ms = timeout, token: useToken = bearer } = {}) {
    const requestHeaders = { ...baseHeaders, ...extra };
    const init = { method, headers: requestHeaders, signal };

    if (useToken) requestHeaders.Authorization = `Bearer ${useToken}`;

    if (body !== undefined && body !== null) {
      const isForm = typeof FormData !== 'undefined' && body instanceof FormData;
      if (isForm || typeof body === 'string' || body instanceof URLSearchParams) {
        init.body = body;
      } else {
        if (!requestHeaders['Content-Type'] && !requestHeaders['content-type']) requestHeaders['Content-Type'] = 'application/json';
        init.body = JSON.stringify(body);
      }
    }

    let context = { method, url: resolveUrl(path, query), init };
    for (const hook of requestHooks) {
      const patch = await hook(context);
      if (patch) context = { ...context, ...patch };
    }

    const controller = ms ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), ms) : null;
    if (controller && !context.init.signal) context.init = { ...context.init, signal: controller.signal };

    try {
      const response = await resolveFetch()(context.url, context.init);
      const result = {
        data: await parseBody(response),
        status: response.status,
        ok: response.ok,
        headers: response.headers,
        response
      };
      for (const hook of responseHooks) await hook(result);
      if (!response.ok) {
        throw new HttpError(`HTTP ${response.status} untuk ${method} ${context.url}`, {
          status: response.status,
          data: result.data,
          url: context.url,
          response
        });
      }
      return result;
    } catch (error) {
      const httpError = error instanceof HttpError
        ? error
        : new HttpError(error?.message ?? 'Permintaan gagal', { url: context.url, cause: error });
      for (const hook of errorHooks) await hook(httpError);
      throw httpError;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  const api = {
    request,
    get: (path, options) => request('GET', path, options),
    delete: (path, options) => request('DELETE', path, options),
    post: (path, body, options = {}) => request('POST', path, { ...options, body }),
    put: (path, body, options = {}) => request('PUT', path, { ...options, body }),
    patch: (path, body, options = {}) => request('PATCH', path, { ...options, body }),

    setHeader: (name, value) => { baseHeaders[name] = value; return api; },
    setToken: (value) => { bearer = value; return api; },
    get headers() { return { ...baseHeaders }; },
    get token() { return bearer; },
    get baseURL() { return baseURL; },
    replaceUrl(url) { baseURL = url; return api; },
    onRequest: (hook) => (requestHooks.push(hook), api),
    onResponse: (hook) => (responseHooks.push(hook), api),
    onError: (hook) => (errorHooks.push(hook), api)
  };

  return api;
}
