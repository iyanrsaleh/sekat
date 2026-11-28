import { HttpException } from '../Core/httpException.js';
import { cacheRemember, cacheFlush } from '../Core/cache.js';

export const DEFAULTS = {
  app_name: 'Sekat',
  site_title: 'Sekat',
  contact_email: '',
  timezone: 'Asia/Jakarta',
};

export const PUBLIC_KEYS = ['app_name', 'site_title'];

export class SettingRepository {
  #database;

  constructor(database) {
    this.#database = database;
  }

  async all() {
    return cacheRemember('settings', 'all', 60, async () => {
      const values = { ...DEFAULTS };
      for (const row of await this.#database.select('SELECT `key`, `value` FROM settings')) {
        if (Object.hasOwn(DEFAULTS, row.key)) values[row.key] = row.value ?? '';
      }
      return values;
    });
  }

  async publicValues() {
    const all = await this.all();
    const out = {};
    for (const key of PUBLIC_KEYS) out[key] = all[key] ?? '';
    return out;
  }

  async update(input) {
    if (Object.keys(input).length === 0) throw new HttpException(422, 'VALIDATION_ERROR', 'Tidak ada pengaturan yang dikirim');

    for (let [key, value] of Object.entries(input)) {
      if (!Object.hasOwn(DEFAULTS, key)) throw new HttpException(422, 'UNKNOWN_SETTING', `Kunci pengaturan tidak dikenal: ${key}`);
      if (typeof value !== 'string' && typeof value !== 'number' && typeof value !== 'boolean' && value !== null) {
        throw new HttpException(422, 'VALIDATION_ERROR', `Nilai ${key} tidak valid`);
      }

      value = String(value ?? '').replace(/[\r\n]/g, '').trim();

      if ([...value].length > 2000) throw new HttpException(422, 'VALIDATION_ERROR', `Nilai ${key} terlalu panjang`);

      if (key === 'contact_email' && value !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        throw new HttpException(422, 'VALIDATION_ERROR', 'Email kontak tidak valid');
      }

      await this.#database.execute(
        'INSERT INTO settings (`key`, `value`) VALUES (:key, :value) ON DUPLICATE KEY UPDATE `value` = VALUES(`value`)',
        { key, value },
      );
    }

    cacheFlush('settings');

    return this.all();
  }

  async publicApiLock() {
    const row = await this.#database.first('SELECT `value` FROM settings WHERE `key` = :key', { key: 'public_api_lock' });
    if (row === null) return null;
    return String(row.value ?? '') === '1';
  }

  async savePublicApiLock(closed) {
    await this.#database.execute(
      'INSERT INTO settings (`key`, `value`) VALUES (:key, :value) ON DUPLICATE KEY UPDATE `value` = VALUES(`value`)',
      { key: 'public_api_lock', value: closed ? '1' : '0' },
    );
  }
}
