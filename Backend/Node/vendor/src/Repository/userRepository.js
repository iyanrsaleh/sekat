import { hash as bcryptHash, verify as bcryptVerify } from './passwordHash.js';
import { HttpException } from '../Core/httpException.js';
import { roleKnown, Role } from '../Core/role.js';

export class UserRepository {
  #database;
  #roles;

  constructor(database, configuredRoles) {
    this.#database = database;
    this.#roles = configuredRoles;
  }

  async findByEmail(email) {
    return this.#database.first(
      'SELECT id, name, email, password, role, avatar, provider FROM users WHERE email = :email LIMIT 1',
      { email: email.toLowerCase().trim() },
    );
  }

  async create(name, email, password, role = Role.USER, provider = 'local') {
    email = email.toLowerCase().trim();

    if (!roleKnown(role, this.#roles)) throw new HttpException(422, 'ROLE_UNKNOWN', 'Role tidak dikenal');
    if ((await this.findByEmail(email)) !== null) throw new HttpException(422, 'EMAIL_TAKEN', 'Email sudah terdaftar');

    await this.#database.execute(
      'INSERT INTO users (name, email, password, role, provider) VALUES (:name, :email, :password, :role, :provider)',
      { name: name.trim(), email, password: await bcryptHash(password), role, provider: provider === 'google' ? 'google' : 'local' },
    );

    return { id: this.#database.lastInsertId(), name: name.trim(), email, role, provider: provider === 'google' ? 'google' : 'local' };
  }

  async find(id) {
    return this.#database.first('SELECT id, name, email, role, avatar, provider FROM users WHERE id = :id', { id });
  }

  async markProvider(id, provider) {
    await this.#database.execute('UPDATE users SET provider = :provider WHERE id = :id', { provider: provider === 'google' ? 'google' : 'local', id });
  }

  async updatePassword(id, password) {
    await this.#database.execute('UPDATE users SET password = :password WHERE id = :id', { password: await bcryptHash(password), id });
  }

  async markEmailVerified(id) {
    await this.#database.execute('UPDATE users SET email_verified_at = NOW() WHERE id = :id AND email_verified_at IS NULL', { id });
  }

  async passwordHash(id) {
    const row = await this.#database.first('SELECT password FROM users WHERE id = :id', { id });
    return row === null ? null : row.password;
  }

  async verifyPassword(hash, password) {
    return bcryptVerify(hash, password);
  }

  async setAvatar(id, url) {
    await this.#database.execute('UPDATE users SET avatar = :avatar WHERE id = :id', { avatar: url, id });
  }

  async updateProfile(id, name, email) {
    await this.#database.execute('UPDATE users SET name = :name, email = :email WHERE id = :id', { name: name.trim(), email: email.toLowerCase().trim(), id });
  }

  async emailTakenByOther(email, exceptId) {
    return (await this.#database.first('SELECT id FROM users WHERE email = :email AND id <> :id', { email: email.toLowerCase().trim(), id: exceptId })) !== null;
  }

  async count() {
    const row = await this.#database.first('SELECT COUNT(*) AS total FROM users');
    return Number(row?.total ?? 0);
  }
}
