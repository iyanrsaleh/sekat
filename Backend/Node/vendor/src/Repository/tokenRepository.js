import { randomBytes, createHash } from 'node:crypto';

export class TokenRepository {
  #database;

  constructor(database) {
    this.#database = database;
  }

  async issue(userId, type, days) {
    const token = 'NX_' + randomBytes(32).toString('hex');
    const expiresAt = formatMysqlDate(addDays(new Date(), days));

    await this.#database.execute(
      'INSERT INTO auth_tokens (user_id, token_hash, expires_at, type) VALUES (:user_id, :token_hash, :expires_at, :type)',
      { user_id: userId, token_hash: sha256(token), expires_at: expiresAt, type },
    );

    return { token, expires_at: expiresAt };
  }

  async findUserByAccessToken(token) {
    return this.#findUserByToken(token, 'access');
  }

  async findUserByRefreshToken(token) {
    return this.#findUserByToken(token, 'refresh');
  }

  async revoke(token) {
    await this.#database.execute('DELETE FROM auth_tokens WHERE token_hash = :token_hash', { token_hash: sha256(token) });
  }

  async revokeAllForUser(userId) {
    await this.#database.execute('DELETE FROM auth_tokens WHERE user_id = :user_id', { user_id: userId });
  }

  async purgeExpired() {
    return this.#database.execute('DELETE FROM auth_tokens WHERE expires_at <= :now', { now: formatMysqlDate(new Date()) });
  }

  async #findUserByToken(token, type) {
    return this.#database.first(
      `SELECT u.id, u.name, u.email, u.role, u.avatar, u.provider
       FROM auth_tokens t
       INNER JOIN users u ON u.id = t.user_id
       WHERE t.token_hash = :token_hash AND t.type = :type AND t.expires_at > :now
       LIMIT 1`,
      { token_hash: sha256(token), type, now: formatMysqlDate(new Date()) },
    );
  }
}

export function sha256(value) {
  return createHash('sha256').update(value).digest('hex');
}

export function addDays(date, days) {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}

export function addMinutes(date, minutes) {
  return new Date(date.getTime() + minutes * 60 * 1000);
}

/** 'YYYY-MM-DD HH:mm:ss' — format yang sama dibaca/ditulis MySQL DATETIME, konsisten dengan dateStrings:true di database.js. */
export function formatMysqlDate(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}
