import { HttpException } from './httpException.js';
import { env } from './env.js';

const MAX_BODY_BYTES = 8 * 1024 * 1024; // 8MB — cukup untuk JSON + upload gambar/PDF kecil

/**
 * Padanan App\Core\Request. Dibuat sekali per request lewat Request.capture(req),
 * yang membaca body mentah secara async (Node tidak punya php://input sinkron).
 */
export class Request {
  #attributes = {};

  constructor(method, path, query, headers, rawBodyBuffer, remoteAddr, cookies) {
    this.methodValue = method;
    this.pathValue = path;
    this.queryValue = query;
    this.headersValue = headers;
    this.rawBodyBuffer = rawBodyBuffer;
    this.remoteAddr = remoteAddr;
    this.cookiesValue = cookies;
  }

  static async capture(req) {
    const url = new URL(req.url ?? '/', 'http://localhost');
    const path = '/' + url.pathname.replace(/^\/+|\/+$/g, '');
    const query = Object.fromEntries(url.searchParams);
    const headers = req.headers;
    const cookies = parseCookies(headers.cookie);
    const remoteAddr = req.socket?.remoteAddress ?? 'unknown';

    const chunks = [];
    let total = 0;
    await new Promise((resolve, reject) => {
      req.on('data', (chunk) => {
        total += chunk.length;
        if (total > MAX_BODY_BYTES) {
          reject(new HttpException(413, 'PAYLOAD_TOO_LARGE', 'Body request terlalu besar'));
          req.destroy();
          return;
        }
        chunks.push(chunk);
      });
      req.on('end', resolve);
      req.on('error', reject);
    });

    return new Request(
      (req.method ?? 'GET').toUpperCase(),
      path,
      query,
      headers,
      Buffer.concat(chunks),
      remoteAddr,
      cookies,
    );
  }

  method() {
    return this.methodValue;
  }

  path() {
    return this.pathValue;
  }

  setAttribute(key, value) {
    this.#attributes[key] = value;
  }

  attribute(key, fallback = null) {
    return key in this.#attributes ? this.#attributes[key] : fallback;
  }

  cookie(key, fallback = null) {
    return this.cookiesValue[key] ?? fallback;
  }

  queryAll() {
    return this.queryValue;
  }

  query(key, fallback = null) {
    return this.queryValue[key] ?? fallback;
  }

  header(name) {
    const value = this.headersValue[name.toLowerCase()];
    return value === undefined ? null : Array.isArray(value) ? value.join(', ') : String(value);
  }

  bearerToken() {
    const header = this.header('Authorization');
    if (header === null) return null;
    const match = /^Bearer\s+(.+)$/i.exec(header.trim());
    return match ? match[1].trim() : null;
  }

  /** @returns {object} body JSON, atau {} bila body kosong. HttpException 400 bila rusak. */
  json() {
    const raw = this.rawBodyBuffer.toString('utf8').trim();
    if (raw === '') return {};
    let data;
    try {
      data = JSON.parse(raw);
    } catch {
      throw new HttpException(400, 'INVALID_JSON', 'Body request bukan JSON yang valid');
    }
    if (typeof data !== 'object' || data === null || Array.isArray(data)) {
      throw new HttpException(400, 'INVALID_JSON', 'Body request harus berupa objek JSON');
    }
    return data;
  }

  rawBody() {
    return this.rawBodyBuffer.toString('utf8');
  }

  /**
   * Parsing multipart/form-data minimal (satu field file bernama "file").
   * @returns {{name: string, filename: string, mime: string, data: Buffer}|null}
   */
  file(key) {
    const contentType = this.header('Content-Type') ?? '';
    const match = /boundary=(?:"([^"]+)"|([^;]+))/i.exec(contentType);
    if (!match) return null;
    const boundary = match[1] ?? match[2];
    return parseMultipart(this.rawBodyBuffer, boundary, key);
  }

  /** Akar situs sesuai host yang diminta. Padanan Request::appOrigin(). */
  appOrigin() {
    const host = this.header('Host') ?? 'localhost';
    return (this.https() ? 'https' : 'http') + '://' + host;
  }

  https() {
    const forwarded = (this.header('X-Forwarded-Proto') ?? '').toLowerCase().trim();
    if (forwarded !== 'https') return false;
    const trusted = env('TRUSTED_PROXIES');
    if (!trusted) return false;
    return trusted.split(',').map((p) => p.trim()).includes(this.remoteAddr);
  }

  /** Alamat halaman yang diminta, tanpa query. Padanan Request::pageUrl(). */
  pageUrl() {
    return this.appOrigin() + (this.pathValue === '/' ? '/' : this.pathValue);
  }
}

function parseCookies(header) {
  const out = {};
  if (!header) return out;
  for (const part of header.split(';')) {
    const index = part.indexOf('=');
    if (index === -1) continue;
    const key = part.slice(0, index).trim();
    const value = part.slice(index + 1).trim();
    if (key !== '') out[key] = decodeURIComponent(value);
  }
  return out;
}

/** Bangun string Set-Cookie satu baris. Dipakai controller lewat response.withCookie(). */
export function serializeCookie(name, value, { expires, maxAge, path = '/', secure = false, httpOnly = false, sameSite = 'Lax' } = {}) {
  let out = `${name}=${encodeURIComponent(value)}`;
  out += `; Path=${path}`;
  if (expires instanceof Date) out += `; Expires=${expires.toUTCString()}`;
  if (maxAge !== undefined) out += `; Max-Age=${maxAge}`;
  if (secure) out += '; Secure';
  if (httpOnly) out += '; HttpOnly';
  if (sameSite) out += `; SameSite=${sameSite}`;
  return out;
}

function parseMultipart(buffer, boundary, wantedField) {
  const delimiter = Buffer.from('--' + boundary);
  const parts = splitBuffer(buffer, delimiter);

  for (const part of parts) {
    const headerEnd = part.indexOf('\r\n\r\n');
    if (headerEnd === -1) continue;
    const rawHeaders = part.subarray(0, headerEnd).toString('utf8');
    let body = part.subarray(headerEnd + 4);
    if (body.subarray(-2).toString() === '\r\n') body = body.subarray(0, -2);

    const nameMatch = /name="([^"]*)"/i.exec(rawHeaders);
    const name = nameMatch ? nameMatch[1] : '';
    if (name !== wantedField) continue;

    const filenameMatch = /filename="([^"]*)"/i.exec(rawHeaders);
    const typeMatch = /Content-Type:\s*([^\r\n]+)/i.exec(rawHeaders);

    return {
      name,
      filename: filenameMatch ? filenameMatch[1] : '',
      mime: typeMatch ? typeMatch[1].trim() : 'application/octet-stream',
      data: body,
    };
  }

  return null;
}

function splitBuffer(buffer, delimiter) {
  const parts = [];
  let start = buffer.indexOf(delimiter);
  while (start !== -1) {
    const next = buffer.indexOf(delimiter, start + delimiter.length);
    const sliceEnd = next === -1 ? buffer.length : next;
    const chunk = buffer.subarray(start + delimiter.length, sliceEnd);
    // Tiap part diawali \r\n lalu header; buang \r\n pembuka itu.
    parts.push(chunk.subarray(chunk[0] === 0x0d ? 2 : 0));
    if (next === -1) break;
    start = next;
  }
  return parts;
}
