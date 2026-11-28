import { HttpException } from '../Core/httpException.js';
import { Role } from '../Core/role.js';
import { sendMail } from '../Core/mailer.js';
import { verifyGoogleIdToken } from '../Core/googleIdToken.js';
import { serializeCookie } from '../Core/request.js';
import { Response } from '../Core/response.js';

/** Padanan App\Controller\AuthController. */
export class AuthController {
  #users;
  #tokens;
  #audit;
  #emailTokens;
  #debug;
  #cookieRefresh;
  #googleClientId;
  #mailConfig;

  constructor(users, tokens, audit, emailTokens, debug = false, cookieRefresh = false, googleClientId = '', mailConfig = {}) {
    this.#users = users;
    this.#tokens = tokens;
    this.#audit = audit;
    this.#emailTokens = emailTokens;
    this.#debug = debug;
    this.#cookieRefresh = cookieRefresh;
    this.#googleClientId = googleClientId;
    this.#mailConfig = mailConfig;
  }

  async login(params, request) {
    const input = request.json();
    const email = String(input.email ?? '').toLowerCase().trim();
    const password = String(input.password ?? '');

    if (email === '') throw new HttpException(422, 'VALIDATION_ERROR', 'Email wajib diisi');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpException(422, 'VALIDATION_ERROR', 'Format email tidak valid');
    if (password === '') throw new HttpException(422, 'VALIDATION_ERROR', 'Password wajib diisi');

    const user = await this.#users.findByEmail(email);

    if (user === null || !(await this.#users.verifyPassword(user.password, password))) {
      await this.#audit.record('auth.login_failed', null, { email }, request.remoteAddr);
      throw new HttpException(401, 'INVALID_CREDENTIALS', 'Email atau password salah');
    }

    await this.#audit.record('auth.login', user.id, { email }, request.remoteAddr);

    return this.#tokenPayload(user.id, request);
  }

  /** Client ID publik untuk tombol Google di halaman masuk/daftar. */
  async googleClient() {
    return Response.json({ client_id: this.#googleClientId });
  }

  /** Masuk atau buat akun dari ID token Google. */
  async google(params, request) {
    if (this.#googleClientId === '') {
      throw new HttpException(503, 'GOOGLE_NOT_CONFIGURED', 'Google OAuth belum diatur. Isi client_id di vendor/config/oauth.js');
    }

    const credential = String(request.json().credential ?? '').trim();
    if (credential === '') throw new HttpException(422, 'VALIDATION_ERROR', 'credential wajib diisi');

    const profile = await verifyGoogleIdToken(credential, this.#googleClientId);
    let user = await this.#users.findByEmail(profile.email);
    let created = false;

    if (user === null) {
      user = await this.#users.create(profile.name, profile.email, cryptoRandom(), Role.USER, 'google');
      created = true;
    } else {
      await this.#users.markProvider(user.id, 'google');
    }

    await this.#users.markEmailVerified(user.id);
    await this.#audit.record(created ? 'auth.google_register' : 'auth.google_login', user.id, { email: profile.email }, request.remoteAddr);

    return this.#tokenPayload(user.id, request, created ? 201 : 200);
  }

  async register(params, request) {
    const input = request.json();
    const name = String(input.name ?? '').trim();
    const email = String(input.email ?? '').toLowerCase().trim();
    const password = String(input.password ?? '');

    if (name === '') throw new HttpException(422, 'VALIDATION_ERROR', 'Nama wajib diisi');
    if ([...name].length > 120) throw new HttpException(422, 'VALIDATION_ERROR', 'Nama maksimal 120 karakter');
    if (email === '') throw new HttpException(422, 'VALIDATION_ERROR', 'Email wajib diisi');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpException(422, 'VALIDATION_ERROR', 'Format email tidak valid');
    if (password.length < 8) throw new HttpException(422, 'VALIDATION_ERROR', 'Password minimal 8 karakter');

    const user = await this.#users.create(name, email, password, Role.USER);
    await this.#audit.record('auth.register', user.id, { email }, request.remoteAddr);

    const verify = await this.#emailTokens.issue(user.id, 'verify_email', 60);
    const link = `verify-email?token=${verify.token}`;
    await sendMail(email, 'Verifikasi email', `Buka: ${link}`, this.#mailConfig);

    const data = await this.#tokenPayloadData(user.id);
    return Response.json({ ...data, email_verified: false, ...(this.#debug ? { verify_token: verify.token } : {}) }, 201);
  }

  async verifyEmail(params, request) {
    const token = String(request.json().token ?? '');
    if (token === '') throw new HttpException(422, 'VALIDATION_ERROR', 'token wajib diisi');

    const row = await this.#emailTokens.findValid(token, 'verify_email');
    if (row === null) throw new HttpException(400, 'INVALID_TOKEN', 'Token verifikasi tidak valid atau kedaluwarsa');

    await this.#emailTokens.consume(row.id);
    await this.#users.markEmailVerified(row.user_id);
    await this.#audit.record('auth.email_verified', row.user_id);

    return Response.json({ verified: true });
  }

  async forgotPassword(params, request) {
    const email = String(request.json().email ?? '').toLowerCase().trim();
    if (email === '') throw new HttpException(422, 'VALIDATION_ERROR', 'Email wajib diisi');

    const user = await this.#users.findByEmail(email);

    if (user === null) {
      return Response.json({ message: 'Bila email terdaftar, tautan reset telah dikirim.' });
    }

    if (user.provider === 'google') {
      return Response.json({ message: 'Akun ini masuk lewat Google. Tidak ada password untuk direset.' });
    }

    const issued = await this.#emailTokens.issue(user.id, 'reset_password', 30);
    await this.#audit.record('auth.forgot_password', user.id, { email }, request.remoteAddr);

    const link = `${request.appOrigin()}/reset-password?token=${issued.token}`;

    try {
      await sendMail(email, 'Reset password', `Buka tautan ini untuk mengganti password: ${link}`, this.#mailConfig);
    } catch {
      throw new HttpException(503, 'MAIL_FAILED', 'Pengiriman email gagal. Cek konfigurasi SMTP di vendor/config/mail.js.');
    }

    return Response.json({ message: 'Bila email terdaftar, tautan reset telah dikirim.', ...(this.#debug ? { reset_token: issued.token } : {}) });
  }

  async resetPassword(params, request) {
    const input = request.json();
    const token = String(input.token ?? '');
    const password = String(input.password ?? '');

    if (token === '') throw new HttpException(422, 'VALIDATION_ERROR', 'token wajib diisi');
    if (password.length < 8) throw new HttpException(422, 'VALIDATION_ERROR', 'Password minimal 8 karakter');

    const row = await this.#emailTokens.findValid(token, 'reset_password');
    if (row === null) throw new HttpException(400, 'INVALID_TOKEN', 'Token reset tidak valid atau kedaluwarsa');

    await this.#emailTokens.consume(row.id);
    await this.#users.updatePassword(row.user_id, password);
    await this.#audit.record('auth.reset_password', row.user_id);

    return Response.json({ reset: true });
  }

  async refresh(params, request) {
    const refreshToken = this.#cookieRefresh
      ? String(request.cookie('refresh_token', ''))
      : String(request.json().refresh_token ?? '');

    if (refreshToken === '') throw new HttpException(422, 'VALIDATION_ERROR', 'refresh_token wajib diisi');

    const user = await this.#tokens.findUserByRefreshToken(refreshToken);
    if (user === null) throw new HttpException(401, 'INVALID_REFRESH_TOKEN', 'Refresh token tidak valid atau kedaluwarsa');

    await this.#tokens.revoke(refreshToken);
    await this.#audit.record('auth.refresh', user.id);

    return this.#tokenPayload(user.id, request);
  }

  async logout(params, request) {
    const token = request.attribute('token');
    if (typeof token === 'string') await this.#tokens.revoke(token);

    const user = request.attribute('user');
    await this.#audit.record('auth.logout', user ? Number(user.id ?? 0) : null);

    return Response.noContent();
  }

  async #tokenPayloadData(userId) {
    const user = await this.#users.find(userId);
    const access = await this.#tokens.issue(userId, 'access', 7);
    const refresh = await this.#tokens.issue(userId, 'refresh', 90);

    return {
      access_token: access.token,
      ...(this.#cookieRefresh ? { cookie_refresh: true } : { refresh_token: refresh.token }),
      expires_in: 604800,
      token_type: 'Bearer',
      user,
      __refreshToken: refresh.token,
    };
  }

  async #tokenPayload(userId, request, statusCode = 200) {
    const data = await this.#tokenPayloadData(userId);
    const refreshToken = data.__refreshToken;
    delete data.__refreshToken;

    let response = Response.json(data, statusCode);

    if (this.#cookieRefresh) {
      response = response.withCookie(serializeCookie('refresh_token', refreshToken, {
        maxAge: 90 * 24 * 60 * 60,
        path: '/',
        secure: request.https(),
        httpOnly: true,
        sameSite: 'Lax',
      }));
    }

    return response;
  }
}

function cryptoRandom() {
  return Array.from({ length: 24 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
}
