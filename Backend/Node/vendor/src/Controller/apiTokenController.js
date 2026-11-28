import { HttpException } from '../Core/httpException.js';
import { Response } from '../Core/response.js';

/** Pengelola token API (admin): buat dengan masa berlaku, daftar, cabut, grant. Padanan App\Controller\ApiTokenController. */
export class ApiTokenController {
  #tokens;
  #settings;

  constructor(tokens, settings = null) {
    this.#tokens = tokens;
    this.#settings = settings;
  }

  async store(params, request) {
    const input = request.json();
    const name = String(input.name ?? '').toLowerCase().trim();
    const secret = input.token !== undefined ? String(input.token) : null;
    const expires = this.#expiry(input);

    return Response.json(await this.#tokens.create(name, secret, expires), 201);
  }

  async index() {
    return Response.json({ items: await this.#tokens.all() });
  }

  async destroy(params) {
    if (!(await this.#tokens.revoke(String(params.name ?? '')))) return Response.error('TOKEN_NOT_FOUND', 'Nama token tidak ada', 404);
    return Response.noContent();
  }

  async lockShow() {
    return Response.json({ closed: await this.#closed() });
  }

  async lockSave(params, request) {
    const input = request.json();
    if (typeof input.closed !== 'boolean') throw new HttpException(422, 'VALIDATION_ERROR', 'Nilai closed harus true atau false');
    if (!this.#settings) throw new HttpException(500, 'SETTINGS_MISSING', 'Pengaturan API lock tidak tersedia');

    await this.#settings.savePublicApiLock(input.closed);
    return Response.json({ closed: input.closed });
  }

  async #closed() {
    if (!this.#settings) return false;
    const closed = await this.#settings.publicApiLock();
    if (closed === null) {
      await this.#settings.savePublicApiLock(false);
      return false;
    }
    return closed;
  }

  async grantsIndex() {
    return Response.json({ items: await this.#tokens.grants() });
  }

  async grantStore(params, request) {
    const input = request.json();
    await this.#tokens.grant(String(input.token ?? ''), String(input.kind ?? 'api'), String(input.name ?? ''));
    return Response.json({ granted: true }, 201);
  }

  async grantDestroy(params) {
    const removed = await this.#tokens.revokeGrant(String(params.name ?? ''), String(params.kind ?? ''), String(params.resource ?? ''));
    if (!removed) return Response.error('GRANT_NOT_FOUND', 'Grant tidak ada', 404);
    return Response.noContent();
  }

  /** Mengubah days/months/years menjadi Date kadaluwarsa. Wajib satu saja. */
  #expiry(input) {
    const fields = { days: 'days', months: 'months', years: 'years' };
    const given = {};

    for (const [field, unit] of Object.entries(fields)) {
      if (Object.hasOwn(input, field)) given[unit] = Number(input[field]);
    }

    if (Object.keys(given).length > 1) throw new HttpException(400, 'VALIDATION_ERROR', 'Isi salah satu: days, months, atau years');
    if (Object.keys(given).length === 0) return null;

    const [unit, amount] = Object.entries(given)[0];
    if (amount < 1) throw new HttpException(422, 'VALIDATION_ERROR', `Nilai ${unit} minimal 1`);

    const date = new Date();
    if (unit === 'days') date.setDate(date.getDate() + amount);
    else if (unit === 'months') date.setMonth(date.getMonth() + amount);
    else date.setFullYear(date.getFullYear() + amount);

    return date;
  }
}
