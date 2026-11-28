import { randomBytes } from 'node:crypto';
import { sha256, addMinutes, formatMysqlDate } from './tokenRepository.js';

export class EmailTokenRepository {
  #database;

  constructor(database) {
    this.#database = database;
  }

  async issue(userId, purpose, minutes) {
    const token = 'NX_' + randomBytes(32).toString('hex');
    const expiresAt = formatMysqlDate(addMinutes(new Date(), minutes));

    await this.#database.execute(
      'INSERT INTO email_tokens (user_id, token_hash, purpose, expires_at) VALUES (:user_id, :token_hash, :purpose, :expires_at)',
      { user_id: userId, token_hash: sha256(token), purpose, expires_at: expiresAt },
    );

    return { token };
  }

  async findValid(token, purpose) {
    return this.#database.first(
      `SELECT id, user_id FROM email_tokens
       WHERE token_hash = :token_hash AND purpose = :purpose AND used_at IS NULL AND expires_at > :now
       LIMIT 1`,
      { token_hash: sha256(token), purpose, now: formatMysqlDate(new Date()) },
    );
  }

  async consume(id) {
    await this.#database.execute('UPDATE email_tokens SET used_at = NOW() WHERE id = :id', { id });
  }

  async purgeExpired() {
    return this.#database.execute('DELETE FROM email_tokens WHERE expires_at <= :now OR used_at IS NOT NULL', { now: formatMysqlDate(new Date()) });
  }
}
