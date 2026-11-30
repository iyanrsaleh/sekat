# Sekat UI

Kerangka minimal untuk bangun UI web, mobile web, dan PWA pakai HTML, CSS, dan JavaScript
vanilla — tanpa `node_modules` di produksi, tanpa komponen yang dipaksakan.

**Nama:** Sekat UI · **Versi:** 3.0.0 · **Entry:** `src/index.js`

## Cara kerja (mirip React Native)

Ada satu root aplikasi, lalu kamu **compose sendiri** screen/komponen yang kamu butuhkan
sebagai modul JS biasa, pakai style sendiri. Framework-nya tidak tahu dan tidak peduli
bagaimana kamu menyusun folder atau menulis komponenmu — tidak ada aturan baku yang
dipaksakan.

Yang disediakan Sekat JS cuma **kernel**:

| Bagian | Fungsi |
|---|---|
| `UISekat` | root aplikasi — lifecycle (`init`, `destroy`), konfigurasi, tema |
| `Router` | cocokkan path → render, mode hash/history, parameter, guard, lazy load |
| `PageManager` | render halaman ke DOM + transisi masuk |
| `Store` | state reaktif sederhana (`get/set/update/patch/subscribe`) |
| `EventBus` | `on/once/off/emit` untuk komunikasi antar bagian |
| `createHttp` | pembungkus `fetch` (JSON otomatis, timeout, hook, error) |
| `app.dialog` | `alert/confirm/prompt` — satu panggilan imperatif ala `Alert.alert()` React Native |

Tidak ada di atas yang membuatkan markup *halaman* atau style untukmu, dan tidak ada behavior
wiring bawaan untuk widget (tabs/accordion/list/form/modal/popup) — itu semua kamu tulis sendiri
di `features/`-mu, persis seperti menulis logic komponen sendiri di React Native. Framework
sama sekali tidak mengirim CSS dan tidak memaksakan nama kelas apa pun ke markup-mu.

`app.dialog` adalah **satu-satunya pengecualian yang disengaja**, karena posisinya beda dari
komponen UI: di React Native, `Alert.alert(title, message, buttons)` juga API bawaan yang
langsung memanggil dialog native platform — bukan sesuatu yang kamu "bangun" sebagai komponen.
`app.dialog` meniru itu: satu panggilan JS, dirender browser lewat elemen `<dialog>` native
(lihat `src/dialog.js`). Tidak ada kelas CSS yang dipaksakan — cuma atribut internal
`data-sekat-dialog-*` buat nemu tombol/input, selebihnya style tag `dialog`/`button` biasa,
bisa kamu timpa total atau diabaikan (defaultnya sudah tampilan native browser, bukan
`window.alert()` yang kebeletblok dan tidak bisa distyle sama sekali). Atribut
`data-sekat-view`/`data-sekat-active` juga di kategori yang sama — jejak internal `Router`/
`PageManager` buat menemukan kontainer mount, bukan kelas CSS, tidak perlu kamu sentuh.

## Kulit bebas pilih

Karena tidak ada sistem tema yang mengikat, kulit aplikasi boleh dibangun dengan framework
CSS/UI apa pun — bukan cuma CSS tulisan tangan seperti `assets/css/style.css` di demo ini.
Beberapa contoh yang bisa langsung dipasang tanpa bertentangan dengan Sekat JS:

| Framework | Kegunaan |
|---|---|
| Tailwind CSS | Utility-first CSS, desain fleksibel |
| Bulma | CSS framework sederhana |
| Foundation | Responsive web design |
| Material UI (MUI) | Komponen UI React |
| Ant Design | UI dashboard dan aplikasi enterprise |
| Chakra UI | Komponen UI React |
| DaisyUI | Komponen siap pakai berbasis Tailwind |
| UIkit | Framework UI lengkap |

Sekat JS cuma menyediakan alur sistemnya (core, router, page, state) — bukan aturan tema —
jadi memilih salah satu di atas, mencampur beberapa, atau menulis CSS sendiri sama-sama sah.

## Contoh minimal

```js
import { UISekat } from './src/index.js';

const app = new UISekat({
  root: '#app',
  routes: [
    { path: '/', name: 'home', render: () => '<h1>Halo</h1>' },
    { path: '/task/:id', name: 'task', render: ({ params }) => `<h1>Task ${params.id}</h1>` }
  ]
}).init();

app.on('route:after', ({ name }) => console.log('pindah ke', name));
```

## Menyusun modul sendiri (contoh, bukan aturan wajib)

Demo di `index.html` disusun seperti ini — boleh ditiru sepenuhnya, boleh diabaikan total dan
diganti dengan gayamu sendiri:

```text
index.html             → entry point, link ke assets/css/style.css + public/main.js
public/main.js         → bikin app, pasang routes, panggil setiap setup fitur (seperti App.js di RN)
public/routes.js       → daftar rute, impor render function dari pages/
public/api.js          → satu tempat pendaftaran resource API demo (pakai createResource dari src/)
public/pages/index.js  → barrel halaman: re-export utilitas kernel + resource API
public/pages/*.js      → satu file per halaman, export default function render(ctx)
public/pwa.js, theme.js, base.js → satu file per potongan perilaku/konfigurasi mandiri
src/                   → kernel Sekat JS sendiri — flat, satu file per kemampuan, tanpa CSS
assets/css/style.css   → CSS demo ini sendiri (bukan bawaan framework)
assets/icons/          → ikon PWA
manifest.webmanifest, sw.js → di root, scope PWA mencakup seluruh proyek
```

Pembagian `public/` (layer JS: main/routes/pages/features) vs `src/` (kernel) vs `assets/`
(CSS & ikon) ini mengikuti konvensi folder proyek PHP "Sekat" (`framework/public` vs
`framework/vendor`) supaya tidak berbeda gaya — bukan aturan yang dipaksakan Sekat JS sendiri.

Tidak ada folder yang wajib dan tidak ada yang mengunci penamaannya — ini cuma satu cara yang
terbukti enak dipakai di demo, sama seperti kamu bebas menyusun `screens/`, `components/`, atau
`hooks/` sendiri di proyek React Native.

## Import map: `sekat` / `sekat/pages`

`index.html` mendeklarasikan `<script type="importmap">` — fitur **native browser** (Chrome/Edge
89+, Firefox 108+, Safari 16.4+), bukan build step/bundler apa pun:

```json
{ "imports": { "sekat": "./src/index.js", "sekat/pwa": "./src/pwa.js", "sekat/pages": "./public/pages/index.js" } }
```

Jadi file mana pun bisa `import { ... } from 'sekat'` alih-alih path relatif panjang
(`'../../src/index.js'`, dst.) ke kernel, dan halaman (`public/pages/*.js`) cukup
`import { ... } from 'sekat/pages'` ke barrel `public/pages/index.js`. Ini murni kosmetik/DX
— tidak mengubah apa yang diekspor kernel, dan tidak butuh `npm install` atau toolchain apa
pun. Kalau menyalin proyek ini ke host lain, import map ini ikut persis di `index.html`, tidak
ada langkah setup tambahan.

Resource API sendiri contohnya:

```js
// public/api.js
import { createResource } from 'sekat';

export const getPhotos = createResource('news.photos', (app) =>
  app.http.get('https://jsonplaceholder.typicode.com/photos', { query: { _limit: 15 } })
    .then((res) => res.data)
);
```

Halaman mengambilnya lewat barrel `public/pages/index.js` (dipetakan sebagai `sekat/pages`),
bukan mengimpor `public/api.js` langsung:

```js
// public/pages/news.js
import { escapeHTML, slugify, getPhotos } from 'sekat/pages';

const photos = await getPhotos(app); // fetch sekali, lalu dari cache
```

## Resource API (cache terpusat)

Mekanisme cache adalah utilitas kernel di `src/resource.js` (`createResource`), bukan file
ad-hoc per fitur — lihat contoh di atas. `createResource` menangani cache di `app.store`,
dedupe request bersamaan, serta menyediakan `has`, `peek`, `invalidate`, dan `refresh`. Opsi
`ttl` (ms) bisa dipakai kalau cache perlu kedaluwarsa otomatis.

## Menjalankan

Tidak ada dependency runtime dan tidak ada CSS yang dikirim. Node.js/npm di sini cuma alat
pengembangan opsional — kernelnya sendiri cukup `src/index.js` dan file-file di sebelahnya,
file statis biasa yang bisa disajikan dari server apa pun: Nginx, Apache, atau langsung dibuka
via Node kalau proyekmu memang jalan di Node. Bukan keduanya yang disyaratkan.

Demo ini pakai mode router `hash` secara default (`#/...`) — nol konfigurasi server, jalan di
static host paling sederhana sekalipun. Mode `history` (URL asli, SEO-friendly, tapi butuh
rewrite rule server) tersedia sebagai upgrade opsional — lihat [README-1.md](README-1.md)
untuk langkah lengkapnya (termasuk kenapa itu bukan default).

## PWA — SW mati otomatis saat dev

`sw.js` network-first bikin perubahan file di dev lokal terasa basi kalau SW selalu aktif
(butuh naikkan versi `CACHE` manual tiap kali). Supaya ini tidak terjadi, `src/pwa.js`
menyediakan `isLocalDev()` — mendeteksi host dev (`localhost`/`127.0.0.1`/`[::1]`/`0.0.0.0`/
`*.localhost`) — dan `public/pwa.js` memakainya lewat argumen kedua opsional `setupPwa(app,
enabled)` yang dipanggil dari `public/main.js`:

| `enabled` | Perilaku |
|---|---|
| `true` | Paksa nyala — SW register di mana pun dibuka, termasuk `localhost`. |
| `false` | Paksa mati — SW tidak pernah register, termasuk nanti di domain produksi. |
| *(dikosongkan)* | Otomatis — ikut `isLocalDev()`: mati di `localhost`, nyala di produksi. |

Saat mati (baik otomatis maupun dipaksa `false`), `unregisterServiceWorkers()` juga dipanggil
untuk melepas registrasi SW lama + menghapus Cache API kalau ada sisa dari sesi sebelumnya, dan
`<link rel="manifest">` **tidak** disuntik ke `<head>` — `index.html` sengaja tidak
menaruhnya statis, supaya ikon "Install app" di address bar browser tidak kadung muncul padahal
SW-nya mati (ikon itu dipicu manifest-nya sendiri, bukan cuma status SW).

**Penting sebelum rilis:** kalau `public/main.js` memanggil `setupPwa(app, false)` secara
eksplisit (biasa dipakai sementara saat dev), SW akan **tetap mati di produksi juga** — beda
dari argumen dikosongkan yang otomatis nyala begitu dibuka dari domain selain `localhost`.
Pastikan baris itu dikembalikan ke `setupPwa(app)` (tanpa argumen kedua) sebelum deploy, kalau
memang PWA-nya mau aktif untuk pengguna sungguhan.

## Status implementasi

| Bagian | Berkas |
|---|---|
| App root (lifecycle, config, tema) | `src/app.js` |
| Event bus | `src/events.js` |
| Module registry | `src/registry.js` |
| Router (hash/history, params, guard, lazy load) | `src/router.js` |
| Page rendering & lifecycle | `src/page.js` |
| State store + persistensi | `src/store.js` |
| Klien HTTP | `src/http.js` |
| Resource API + cache (`createResource`) | `src/resource.js` |
| Dialog (`alert/confirm/prompt`) | `src/dialog.js` |
| PWA (manifest, service worker, install prompt) | `manifest.webmanifest`, `sw.js`, `src/pwa.js`, ikon di `assets/icons/` |
| Style demo (bukan bawaan framework) | `assets/css/style.css` |
| Demo lengkap | `index.html`, `public/main.js`, `public/routes.js`, `public/api.js`, `public/pages/`, `public/pwa.js`, `public/theme.js` |
