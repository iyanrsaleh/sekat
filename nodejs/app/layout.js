import { escapeHTML } from '../src/utils.js';
import { nav } from './nav.js';

export function layout(routeName, canonicalUrl, { html, title, description, noindex }) {
  // title/description bisa datang dari data eksternal (judul foto jsonplaceholder
  // di news-detail.js) — di-escape sebelum ditempel ke <title>/<meta content>.
  const safeTitle = escapeHTML(title);
  const safeDescription = escapeHTML(description);
  const safeUrl = escapeHTML(canonicalUrl);
  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${safeTitle}</title>
  <meta name="description" content="${safeDescription}" />
  <meta name="robots" content="${noindex ? 'noindex, nofollow' : 'index, follow'}" />
  <link rel="canonical" href="${safeUrl}" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${safeTitle}" />
  <meta property="og:description" content="${safeDescription}" />
  <meta property="og:url" content="${safeUrl}" />
  <!-- rel="manifest" SENGAJA tidak statis di sini — disuntikkan oleh
       sw-register.js hanya saat PWA benar-benar aktif (lihat README.md
       §"SW mati otomatis saat dev"). Kalau statis, browser sudah melihatnya
       saat parsing awal, jadi ikon "Install app" bisa kadung muncul walau
       SW-nya sendiri dimatikan di dev. -->
  <meta name="theme-color" content="#2563eb" />
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bulma@1.0.2/css/bulma.min.css" />
</head>
<body>
  <div id="app">
    ${nav(routeName)}
    ${html}
  </div>
  <!-- Belum ada hydration: TIDAK ada <script type="module"> client, dan
       tombol data-action (Dialog, Form, Navigasi) tetap tidak merespons
       klik karena wiring-nya (setupX(app)) hanya jalan di client, tidak
       pernah dipanggil di sini. Menu navigasi di atas memang <a href>
       biasa supaya tetap jalan tanpa JS. Lihat README.md §"Langkah
       lanjutan" untuk cara menambah hydration sungguhan.

       Satu-satunya JS yang dikirim ke browser ADA (lihat script di bawah),
       tapi cuma untuk registrasi service worker (PWA) — bukan hydration,
       tidak membuat halaman interaktif. Lihat README.md §"PWA". Karena
       tidak ada hydration, halaman tetap 100% terisi saat pertama diterima
       — tidak ada "render kosong lalu diisi JS" yang jadi masalah umum SEO
       di SPA client-side. Lihat README.md §"SEO". -->
  <script src="/sw-register.js" defer></script>
</body>
</html>`;
}
