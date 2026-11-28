import { encode } from './json.js';

/** Bungkus body + status + header. Padanan App\Core\Response. */
export class Response {
  #body;
  #statusCode;
  #headers;

  constructor(body, statusCode, headers) {
    this.#body = body;
    this.#statusCode = statusCode;
    this.#headers = headers;
  }

  static json(data, statusCode = 200) {
    return new Response(encode({ ok: true, data }), statusCode, {
      'Content-Type': 'application/json; charset=utf-8',
    });
  }

  /** Badan JSON protokol, tanpa amplop {ok, data}. */
  static document(data, statusCode = 200) {
    return new Response(encode(data), statusCode, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    });
  }

  static error(code, message, statusCode) {
    return new Response(
      encode({ ok: false, error: { code, message } }),
      statusCode,
      { 'Content-Type': 'application/json; charset=utf-8' },
    );
  }

  static redirect(url, statusCode = 302) {
    return new Response('', statusCode, { Location: url });
  }

  static html(body, statusCode = 200) {
    return new Response(body, statusCode, { 'Content-Type': 'text/html; charset=utf-8' });
  }

  static raw(body, statusCode, headers = {}) {
    return new Response(body, statusCode, headers);
  }

  static file(body, mime) {
    return new Response(body, 200, { 'Content-Type': mime, 'Cache-Control': 'public, max-age=86400' });
  }

  static noContent() {
    return new Response('', 204, {});
  }

  withHeader(name, value) {
    return new Response(this.#body, this.#statusCode, { ...this.#headers, [name]: value });
  }

  /**
   * Menambah satu Set-Cookie (bisa dipanggil berkali-kali; node:http boleh
   * menerima array untuk header yang sama). serialize() di request.js.
   */
  withCookie(cookieString) {
    const existing = this.#headers['Set-Cookie'];
    const next = existing === undefined ? [cookieString] : [...(Array.isArray(existing) ? existing : [existing]), cookieString];
    return new Response(this.#body, this.#statusCode, { ...this.#headers, 'Set-Cookie': next });
  }

  statusCode() {
    return this.#statusCode;
  }

  body() {
    return this.#body;
  }

  /** Kirim lewat node:http ServerResponse — padanan Response::send(). */
  send(res) {
    res.writeHead(this.#statusCode, this.#headers);
    res.end(this.#body);
  }
}
