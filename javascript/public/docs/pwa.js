import { code, p, table } from './helpers.js';

export default {
  id: 'pwa',
  title: 'PWA',
  body: `
    ${p('Helper PWA aman dipanggil di browser tanpa dukungan service worker: hasilnya <code>supported: false</code>, bukan error.')}
    ${code(`
import { registerServiceWorker, createInstallPrompt } from './src/index.js';

const sw = registerServiceWorker({
  url: './sw.js',
  scope: './',
  onUpdate: () => console.log('Versi baru siap dipasang')
});
await sw.register();
await sw.checkUpdate();

const install = createInstallPrompt();
install.subscribe(({ available, installed }) => {
  tombolInstall.hidden = !available;
  if (installed) console.log('Aplikasi sudah terpasang');
});
const hasil = await install.prompt(); // 'accepted' | 'dismissed' | 'unavailable'
    `)}
    ${table(['Ekspor', 'Keterangan'], [
      ['<code>registerServiceWorker(options)</code>', 'Mendaftarkan service worker dan memantau update.'],
      ['<code>createInstallPrompt(options)</code>', 'Membungkus event <code>beforeinstallprompt</code> dan <code>appinstalled</code>.']
    ])}
  `
};
