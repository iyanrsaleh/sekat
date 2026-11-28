import { code, p, note, table } from './helpers.js';

export default {
  id: 'deployment',
  title: 'Deployment & mode router',
  body: `
    ${p('Default demo ini memakai router mode <code>hash</code>: URL berbentuk <code>#/news/judul</code>, tidak butuh konfigurasi server, dan jalan bahkan di hosting statis paling sederhana. Mode <code>history</code> memberi URL asli yang SEO-friendly, tapi butuh server yang mengembalikan <code>index.html</code> untuk URL dalam.')}
    ${table(['Mode', 'URL', 'Butuh konfigurasi server?'], [
      ['<code>hash</code> (default)', '<code>#/news/judul-berita</code>', 'Tidak sama sekali.'],
      ['<code>history</code> (opsional)', '<code>/sekatjs/news/judul-berita</code>', 'Ya: rewrite URL dalam ke <code>index.html</code>.']
    ])}
    ${note('Kalau hosting tidak bisa mengatur rewrite (S3 tanpa redirect rule, <code>python -m http.server</code>, <code>file://</code>), jangan upgrade ke <code>history</code>. Tetap di mode <code>hash</code>.')}

    <h3 class="title is-6 mt-5">1. Aktifkan mode history di public/main.js</h3>
    ${p('Nilai <code>BASE</code> diambil dari <code>public/base.js</code> (default <code>/sekatjs</code>) dan harus sama persis dengan path deploy, <code>href</code> absolut di <code>index.html</code>, serta <code>RewriteBase</code> di <code>.htaccess</code>.')}
    ${code(`
import { UISekat } from '../src/index.js';
import { BASE } from './base.js';

const app = new UISekat({
  root: '#app',
  theme: 'auto',
  mode: 'history',
  base: BASE,
  routes: createRoutes(() => app)
}).init();

// Link lama yang masih memakai href="#/..." diubah ke URL asli.
for (const link of document.querySelectorAll('[data-link]')) {
  const href = link.getAttribute('href');
  if (href?.startsWith('#')) {
    link.setAttribute('href', BASE + (href.slice(1) || '/'));
  }
}
    `)}

    <h3 class="title is-6 mt-5">2. Ganti href di halaman</h3>
    ${p('Semua <code>href="#/..."</code> di <code>public/pages/*.js</code> diganti menjadi URL absolut memakai <code>BASE</code>, supaya link yang dirender langsung terbaca crawler.')}
    ${code(`
// public/pages/index.js
export { BASE } from '../base.js';

// public/pages/news.js
import { BASE } from './index.js';

// <a href="\${BASE}/news" data-link>News</a>
    `)}

    <h3 class="title is-6 mt-5">3. Ubah aset di index.html menjadi absolut</h3>
    ${p('Href relatif seperti <code>./assets/css/style.css</code> akan salah resolve saat <code>index.html</code> dikirim untuk URL dalam (mis. <code>/sekatjs/news/style.css</code>). Ini penyebab error <strong>MIME type text/html</strong> saat memuat CSS/JS.')}
    ${code(`
<link rel="manifest" href="/sekatjs/manifest.webmanifest" />
<link rel="stylesheet" href="/sekatjs/assets/css/style.css" />
<script type="module" src="/sekatjs/public/main.js"></script>
    `)}

    <h3 class="title is-6 mt-5">4. URL service worker di public/pwa.js</h3>
    ${p('Default <code>./sw.js</code> juga diresolusi relatif ke URL halaman aktif. Di mode <code>history</code>, URL dalam bisa membuat registrasi menunjuk ke path yang salah.')}
    ${code(`
import { BASE } from './base.js';
import { registerServiceWorker } from '../src/index.js';

const serviceWorker = registerServiceWorker({
  url: BASE + '/sw.js',
  onUpdate: () => app.events.emit('app:update-ready')
});
    `)}

    <h3 class="title is-6 mt-5">5. Konfigurasi server</h3>
    ${p('<strong>Apache</strong> — <code>.htaccess</code> di root sudah disediakan dan otomatis aktif asal <code>AllowOverride All</code> (atau minimal <code>FileInfo</code>) diizinkan.')}
    ${code(`
# .htaccess (sudah ada di proyek)
RewriteEngine On
RewriteBase /sekatjs/

RewriteCond %{REQUEST_FILENAME} -f [OR]
RewriteCond %{REQUEST_FILENAME} -d
RewriteRule ^ - [L]

RewriteRule ^ index.html [L]
    `)}
    ${p('<strong>Nginx</strong> — tidak membaca <code>.htaccess</code>, jadi atur langsung di server:')}
    ${code(`
location /sekatjs/ {
    try_files $uri $uri/ /sekatjs/index.html;
}
    `)}
    ${note('Tanpa rewrite, URL dalam seperti <code>/sekatjs/news/judul</code> akan 404 saat dibuka langsung atau di-refresh. Dalam kondisi itu, tetap gunakan mode <code>hash</code>.')}

    <h3 class="title is-6 mt-5">Ringkasan</h3>
    ${table(['Situasi', 'Mode router', 'Konfigurasi server'], [
      ['Default di semua host', '<code>hash</code>', 'Tidak perlu.'],
      ['Apache / Nxserver, mau URL SEO-friendly', '<code>history</code>', 'Tidak perlu — <code>.htaccess</code> sudah ada.'],
      ['Nginx, mau URL SEO-friendly', '<code>history</code>', 'Ya — tambahkan <code>try_files</code>.'],
      ['Static host tanpa rewrite', '<code>hash</code>', 'Jangan upgrade.']
    ])}
  `
};
