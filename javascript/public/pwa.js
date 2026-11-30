import { registerServiceWorker, createInstallPrompt, isLocalDev, unregisterServiceWorkers } from 'sekat/pwa';

/**
 * Tombol install PWA + registrasi service worker.
 *
 * @param {boolean} [enabled] Kontrolnya di SINI — panggil `setupPwa(app, false)`
 *   di main.js untuk matikan SW paksa (apa pun hostname-nya). Default
 *   `undefined`/tidak diisi → otomatis: mati di localhost, nyala di produksi.
 */
export function setupPwa(app, enabled) {
  const install = createInstallPrompt();
  install.subscribe(({ available }) => {
    const button = document.getElementById('install-button');
    if (button) button.hidden = !available;
  });
  document.getElementById('install-button')?.addEventListener('click', async () => {
    const outcome = await install.prompt();
    if (outcome === 'accepted') await app.dialog.alert('Aplikasi sedang dipasang.', 'PWA');
  });

  if (location.protocol.startsWith('http')) {
    const skip = enabled === false ? true : enabled === true ? false : isLocalDev();
    if (skip) {
      // Lepas registrasi SW lama yang mungkin nyangkut dari sesi sebelumnya
      // (mis. baru saja ganti dari produksi ke dev), supaya tiap refresh
      // selalu lihat file terbaru. Manifest TIDAK disentuh di sini — dia
      // memang sengaja tidak pernah ditulis ke <head> kalau skip, lihat di
      // bawah (bukan dipasang-lalu-dihapus, supaya browser tidak sempat
      // melihatnya sama sekali → ikon "Install app" tidak pernah muncul).
      unregisterServiceWorkers();
    } else {
      // Manifest baru disuntikkan ke <head> di sini, HANYA saat benar-benar
      // aktif — index.html sengaja tidak menaruhnya statis.
      if (!document.querySelector('link[rel="manifest"]')) {
        const manifestLink = document.createElement('link');
        manifestLink.rel = 'manifest';
        manifestLink.href = './manifest.webmanifest';
        document.head.appendChild(manifestLink);
      }
      // Mode router default di sini adalah "hash" — pathname browser tidak pernah
      // berubah, jadi url default './sw.js' selalu resolve benar relatif ke
      // index.html. (Kalau upgrade ke mode "history", lihat README-1.md —
      // url ini perlu dibuat absolut lagi.)
      const serviceWorker = registerServiceWorker({
        onUpdate: () => app.events.emit('app:update-ready'),
        onError: (error) => console.warn('[pwa] registrasi gagal', error)
      });
      window.addEventListener('load', () => serviceWorker.register());
    }
  }
}
