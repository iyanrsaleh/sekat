/**
 * Satu-satunya JS yang dikirim ke browser di proyek ini — cuma mendaftarkan
 * service worker, BUKAN hydration. Tidak ada routing/interaktivitas client
 * di sini; tombol data-action di halaman Dialog/Form/Navigasi tetap tidak
 * merespons klik (lihat README.md §"Langkah lanjutan").
 */
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((error) => {
      console.warn('[pwa] registrasi service worker gagal', error);
    });
  });
}
