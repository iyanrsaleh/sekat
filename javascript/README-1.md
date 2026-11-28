# Deployment: mode router & server

Default demo ini adalah mode router `hash` (`public/main.js`) — nol konfigurasi server,
jalan di static host paling sederhana sekalipun (`python -m http.server`, buka lewat
`file://`, hosting statis apa pun). Trade-off-nya: URL berbentuk `#/news/judul-berita`, dan
bagian setelah `#` tidak dikirim ke server sehingga umumnya diabaikan mesin pencari (lihat
README.md).

Mode `history` (URL asli, SEO-friendly) tersedia sebagai **upgrade opsional** kalau kamu
butuh URL yang bisa dicrawl — tapi ini **bukan default** karena butuh server diatur supaya
URL dalam (mis. `/sekatjs/news/judul-berita`) tetap mengirim `index.html` saat dibuka
langsung/direfresh, bukan 404. Kalau hosting-mu tidak bisa diatur begitu, jangan upgrade.

## Upgrade ke mode `history`

Semua langkah ini manual (tidak ada build step yang menyinkronkan otomatis) — tiga tempat di
bawah harus menyebut path deploy yang sama persis.

### 1. `public/main.js`

```diff
  const app = new UISekat({
    root: '#app',
    theme: 'auto',
+   mode: 'history',
+   base: BASE,
    routes: createRoutes(() => app)
  }).init();
```

Import `BASE` dari `./base.js` (sudah ada di proyek, isinya `'/sekatjs'` — ganti kalau
deploy di path lain) dan tambahkan loop upgrade nav di akhir `main.js`:

```js
import { BASE } from './base.js';
// ...
for (const link of document.querySelectorAll('[data-link]')) {
  const href = link.getAttribute('href');
  if (href?.startsWith('#')) link.setAttribute('href', `${BASE}${href.slice(1) || '/'}`);
}
```

### 2. Href di halaman

Semua `href="#/..."` di `public/pages/*.js` ganti jadi `href="${BASE}/..."` (import `BASE`
dari `./index.js` setelah menambahkannya ke barrel), supaya link yang dirender langsung jadi
URL asli — bukan fragment yang diabaikan crawler.

### 3. `index.html`

Href relatif (`./manifest.webmanifest`, `./assets/css/style.css`, `./public/main.js`) harus
jadi absolut (`/sekatjs/manifest.webmanifest`, dst.) — kalau tetap relatif, saat
`index.html` dikirim ulang untuk URL dalam, browser salah resolve relatif ke path saat itu
(mis. `/sekatjs/news/manifest.webmanifest`), bukan ke lokasi asli file. Ini sumber error
"MIME type text/html" yang pernah muncul di sesi pengembangan proyek ini.

### 4. `public/pwa.js`

```diff
+ import { BASE } from './base.js';
  ...
  const serviceWorker = registerServiceWorker({
+   url: `${BASE}/sw.js`,
    onUpdate: ...,
    onError: ...
  });
```

Alasan sama seperti poin 3 — `url` default `'./sw.js'` diresolusi relatif ke URL halaman
saat ini, yang di mode `history` bisa jadi URL dalam.

### 5. Server

**Apache** — `.htaccess` di root sudah disediakan, otomatis aktif asal `AllowOverride All`
(atau minimal `FileInfo`) diizinkan.

**Nginx** (tidak baca `.htaccess`, config ditulis di server):

```nginx
location /sekatjs/ {
    try_files $uri $uri/ /sekatjs/index.html;
}
```

**Server statis tanpa fitur rewrite sama sekali** (`python -m http.server`, S3 tanpa
redirect rule, `file://`, dsb.) — tidak bisa diatur seperti di atas. Kalau ini situasimu,
**jangan upgrade ke `history`**, tetap di mode `hash` default.

**Ringkasan:**

| Situasi | Mode router | Butuh konfigurasi server? |
|---|---|---|
| Default (semua host) | `hash` | Tidak sama sekali |
| Apache (Nxserver, dsb.), mau URL SEO-friendly | `history` | Tidak — `.htaccess` sudah ada |
| Nginx, mau URL SEO-friendly | `history` | Ya — tambahkan `try_files` di atas |
| Static host tanpa rewrite | — | Tetap `hash`, jangan upgrade |
