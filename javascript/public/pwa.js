import { registerServiceWorker, createInstallPrompt } from 'sekat/pwa';

/** Tombol install PWA + registrasi service worker. */
export function setupPwa(app) {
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
