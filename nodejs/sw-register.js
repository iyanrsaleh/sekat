/**
 * Satu-satunya JS yang dikirim ke browser di proyek ini — cuma mendaftarkan
 * service worker, BUKAN hydration. Tidak ada routing/interaktivitas client
 * di sini; tombol data-action di halaman Dialog/Form/Navigasi tetap tidak
 * merespons klik (lihat README.md §"Langkah lanjutan").
 *
 * SW otomatis mati di host dev lokal (localhost/127.0.0.1/dst) — SW
 * network-first bikin perubahan file di `node server.js` lokal terasa basi
 * sampai cache dinaikkan manual. Nyala otomatis di host lain (produksi).
 */
const DEV_HOSTNAMES = new Set(['localhost', '127.0.0.1', '[::1]', '0.0.0.0']);
const isLocalDev = DEV_HOSTNAMES.has(location.hostname) || location.hostname.endsWith('.localhost');

// Kontrolnya DI SINI — ganti `null` jadi `true` untuk paksa mati, atau
// `false` untuk paksa nyala (apa pun hostname-nya). `null` = ikut otomatis.
const FORCE_DISABLE_SW = null;

const shouldSkip = FORCE_DISABLE_SW === null ? isLocalDev : FORCE_DISABLE_SW;

if (!shouldSkip) {
  // Manifest disuntikkan ke <head> di sini, HANYA saat benar-benar aktif —
  // app/layout.js sengaja tidak menaruhnya statis (lihat komentar di situ):
  // kalau statis, browser sudah melihatnya saat parsing awal, sebelum skrip
  // ini sempat jalan, jadi ikon "Install app" bisa kadung muncul walau SW-nya
  // dimatikan.
  if (!document.querySelector('link[rel="manifest"]')) {
    const manifestLink = document.createElement('link');
    manifestLink.rel = 'manifest';
    manifestLink.href = '/manifest.webmanifest';
    document.head.appendChild(manifestLink);
  }
}

if ('serviceWorker' in navigator) {
  if (shouldSkip) {
    navigator.serviceWorker.getRegistrations().then((registrations) => {
      registrations.forEach((registration) => registration.unregister());
    });
    if (typeof caches !== 'undefined') {
      caches.keys().then((keys) => keys.forEach((key) => caches.delete(key)));
    }
  } else {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch((error) => {
        console.warn('[pwa] registrasi service worker gagal', error);
      });
    });
  }
}
