import { HttpException } from '../Core/httpException.js';
import { Response } from '../Core/response.js';

/** Padanan App\Controller\MeController. */
export class MeController {
  #users;
  #uploads;
  #audit;
  #tokens;

  constructor(users, uploads, audit, tokens) {
    this.#users = users;
    this.#uploads = uploads;
    this.#audit = audit;
    this.#tokens = tokens;
  }

  async show(params, request) {
    return Response.json(request.attribute('user'));
  }

  /** Ubah nama & email sendiri — email terkunci, sama seperti PHP (lihat komentar di bawah). */
  async updateProfile(params, request) {
    const user = request.attribute('user');
    if (!user) throw new HttpException(401, 'UNAUTHORIZED', 'Token tidak valid');

    const input = request.json();
    const name = String(input.name ?? '').trim();
    const email = String(input.email ?? '').toLowerCase().trim();
    const currentEmail = String(user.email ?? '').toLowerCase().trim();

    if (name === '') throw new HttpException(422, 'VALIDATION_ERROR', 'Nama wajib diisi');
    if ([...name].length > 120) throw new HttpException(422, 'VALIDATION_ERROR', 'Nama maksimal 120 karakter');
    if (email !== '' && email !== currentEmail) throw new HttpException(422, 'EMAIL_LOCKED', 'Alamat email tidak dapat diubah');

    await this.#users.updateProfile(user.id, name, currentEmail);
    await this.#audit.record('user.profile', user.id);

    return Response.json(await this.#users.find(user.id));
  }

  /** Logout dari semua perangkat (cabut semua token user). */
  async logoutAll(params, request) {
    const user = request.attribute('user');
    if (!user) throw new HttpException(401, 'UNAUTHORIZED', 'Token tidak valid');

    await this.#tokens.revokeAllForUser(user.id);
    await this.#audit.record('user.logout_all', user.id);

    return Response.noContent();
  }

  /** Ganti foto profil (multipart field "file", gambar saja). */
  async updateAvatar(params, request) {
    const user = request.attribute('user');
    if (!user) throw new HttpException(401, 'UNAUTHORIZED', 'Token tidak valid');

    const saved = await this.#uploads.save(request, ['png', 'jpg', 'webp']);
    await this.#users.setAvatar(user.id, saved.url);
    await this.#audit.record('user.avatar', user.id);

    return Response.json({ avatar: saved.url });
  }

  /** Ubah password sendiri. */
  async changePassword(params, request) {
    const user = request.attribute('user');
    if (!user) throw new HttpException(401, 'UNAUTHORIZED', 'Token tidak valid');

    const input = request.json();
    const current = String(input.current_password ?? '');
    const next = String(input.new_password ?? '');

    if (current === '') throw new HttpException(422, 'VALIDATION_ERROR', 'Password saat ini wajib diisi');
    if (next.length < 8) throw new HttpException(422, 'VALIDATION_ERROR', 'Password baru minimal 8 karakter');
    if (next === current) throw new HttpException(422, 'VALIDATION_ERROR', 'Password baru harus berbeda');

    const hash = await this.#users.passwordHash(user.id);
    const account = await this.#users.find(user.id);

    if (account?.provider === 'google') throw new HttpException(422, 'GOOGLE_ACCOUNT', 'Akun Google tidak memakai password di sini');
    if (hash === null || !(await this.#users.verifyPassword(hash, current))) {
      throw new HttpException(422, 'INVALID_PASSWORD', 'Password saat ini salah');
    }

    await this.#users.updatePassword(user.id, next);
    await this.#audit.record('user.password', user.id);

    return Response.json({ changed: true });
  }
}
