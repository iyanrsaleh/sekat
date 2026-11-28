import { registerServiceWorker, createInstallPrompt } from 'sekat/pwa';

/**
 * Registrasi service worker untuk Landing. Tombol install PWA hanya
 * dipasang bila markup menyediakan `#install-button` — kalau tidak ada,
 * event `beforeinstallprompt` dibiarkan default browser (tidak ada
 * preventDefault) supaya tidak muncul peringatan "banner not shown".
 */
export function setupPwa(app) {
  const button = document.getElementById('install-button');

  if (button) {
    const install = createInstallPrompt();
    install.subscribe(({ available }) => {
      button.hidden = !available;
    });
    button.addEventListener('click', async () => {
      const outcome = await install.prompt();
      if (outcome === 'accepted') await app.dialog.alert('Aplikasi sedang dipasang.', 'PWA');
    });
  }

  if (location.protocol.startsWith('http')) {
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
