/**
 * Akses pengaturan aplikasi untuk lapisan web (judul halaman, dst).
 * Padanan App\Core\Settings. Diisi sekali lewat setSettingsSource() dari
 * bootstrap. Beda dari PHP: PHP cache di static per-request (proses PHP
 * pendek, otomatis reset). Node adalah proses panjang, jadi SENGAJA tidak
 * nge-cache di layer ini — SettingRepository.all() sendiri sudah punya
 * Cache::remember 60 detik yang di-flush saat update, itu cukup.
 */
let source = null;

export function setSettingsSource(settingRepository) {
  source = settingRepository;
}

export async function settingsAll() {
  try {
    return source ? await source.all() : DEFAULTS;
  } catch {
    return DEFAULTS;
  }
}

export async function siteTitle() {
  const all = await settingsAll();
  return all.site_title || all.app_name || 'Sekat';
}

export const DEFAULTS = {
  app_name: 'Sekat',
  site_title: 'Sekat',
  contact_email: '',
  timezone: 'Asia/Jakarta',
};
