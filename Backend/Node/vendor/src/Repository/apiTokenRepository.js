import { randomBytes } from 'node:crypto';
import { HttpException } from '../Core/httpException.js';
import { sha256, formatMysqlDate } from './tokenRepository.js';

/** Token API nama + masa berlaku + grant. Padanan App\Repository\ApiTokenRepository. */
export class ApiTokenRepository {
  #database;

  constructor(database) {
    this.#database = database;
  }

  async create(name, secret, expires) {
    name = (name ?? '').toLowerCase().trim();

    if (name === '' || !/^[a-z0-9_\-.]+$/.test(name)) {
      throw new HttpException(422, 'VALIDATION_ERROR', 'Nama token hanya huruf kecil, angka, `_`, `-`, `.`');
    }

    if (await this.exists(name)) throw new HttpException(422, 'NAME_TAKEN', 'Nama token sudah ada');

    if (!secret || secret.trim() === '') {
      secret = 'NX_' + randomBytes(8).toString('hex');
    } else if (!secret.startsWith('NX_')) {
      secret = 'NX_' + secret.trim();
    }

    if (secret.length < 8) throw new HttpException(422, 'VALIDATION_ERROR', 'Token minimal 8 karakter');

    await this.#database.execute(
      'INSERT INTO api_tokens (name, token_hash, expires_at) VALUES (:name, :token_hash, :expires_at)',
      { name, token_hash: sha256(secret), expires_at: expires ? formatMysqlDate(expires) : null },
    );

    if ((await this.count()) === 1) await this.grant(name, 'middleware', 'middleware');

    return { name, token: secret, expires: expires ? expires.toISOString() : null };
  }

  async findByToken(secret) {
    return this.#database.first('SELECT id, name, expires_at FROM api_tokens WHERE token_hash = :hash', { hash: sha256(secret) });
  }

  async valid(secret) {
    const row = await this.findByToken(secret);
    if (row === null) return null;
    if (row.expires_at !== null && new Date(row.expires_at).getTime() < Date.now()) return null;
    return row.name;
  }

  async exists(name) {
    return (await this.#database.first('SELECT id FROM api_tokens WHERE name = :name', { name: name.toLowerCase().trim() })) !== null;
  }

  async count() {
    const row = await this.#database.first('SELECT COUNT(*) AS total FROM api_tokens');
    return Number(row?.total ?? 0);
  }

  async all() {
    return this.#database.select('SELECT name, expires_at, created_at FROM api_tokens ORDER BY id ASC');
  }

  async revoke(name) {
    name = name.toLowerCase().trim();
    const deleted = await this.#database.execute('DELETE FROM api_tokens WHERE name = :name', { name });
    if (deleted > 0) await this.#database.execute('DELETE FROM api_grants WHERE token_name = :name', { name });
    return deleted > 0;
  }

  async grant(name, kind, resource) {
    name = name.toLowerCase().trim();
    if (!(await this.exists(name))) throw new HttpException(422, 'TOKEN_NOT_FOUND', 'Nama token tidak ada');
    if (await this.hasGrant(name, kind, resource)) return;
    await this.#database.execute('INSERT INTO api_grants (token_name, kind, name) VALUES (:name, :kind, :resource)', { name, kind, resource });
  }

  async revokeGrant(name, kind, resource) {
    return (await this.#database.execute('DELETE FROM api_grants WHERE token_name = :name AND kind = :kind AND name = :resource', { name: name.toLowerCase().trim(), kind, resource })) > 0;
  }

  async hasGrant(name, kind, resource) {
    return (await this.#database.first('SELECT id FROM api_grants WHERE token_name = :name AND kind = :kind AND name = :resource', { name: name.toLowerCase().trim(), kind, resource })) !== null;
  }

  async grants() {
    return this.#database.select('SELECT token_name, kind, name FROM api_grants ORDER BY token_name');
  }
}
