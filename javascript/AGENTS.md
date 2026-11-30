# Aturan kerja agen — Sekat UI (JavaScript)

Berlaku untuk setiap perubahan di folder ini. Sekat UI adalah kernel browser vanilla
(JavaScript, tanpa CSS/komponen bawaan) — lihat `README.md` untuk gambaran lengkap. Baca
README itu sebelum mengubah isi folder ini.

## Pembagian kerja

| Bagian | Tugas |
| --- | --- |
| `src/` | Kernel — flat, satu file per kemampuan (`router.js`, `store.js`, `http.js`, dst.), tanpa CSS. Jangan menaruh markup atau style di sini. |
| `public/` | App-layer demo: `main.js` (bikin app + panggil setiap `setup*`), `routes.js` (daftar rute), `pages/*.js` (satu file per halaman, `render(ctx)`), `pwa.js`/`theme.js`/`loading.js` (perilaku mandiri). |
| `assets/css/style.css`, `assets/icons/` | Gaya demo ini sendiri — bukan bawaan kernel, bebas diganti. |
| `index.html`, `sw.js`, `manifest.webmanifest` | Shell PWA — lihat §PWA di `README.md` sebelum menyentuh. |

Aturan yang mengikat:

1. Kernel (`src/`) tidak mengirim CSS dan tidak mengunci nama kelas apa pun ke markup.
2. Halaman = fungsi `render(ctx)` yang mengembalikan string HTML — bukan manipulasi DOM manual.
3. Import kernel lewat import map (`'sekat'`, `'sekat/pages'`), bukan path relatif panjang ke `src/index.js`.
4. Jangan import dari proyek lain (`Landing/`, `electron/`, dst.) — bagian portable disalin, tidak pernah diimpor lintas-repo.

## Cara menambah fitur

Halaman baru:

1. Buat `public/pages/<nama>.js`, export default `render(ctx)`.
2. Daftarkan di `public/routes.js`.
3. Kalau perlu utilitas/resource API, barrel-nya `public/pages/index.js` (dipetakan sebagai `sekat/pages`) — bukan import langsung antar halaman.

Kemampuan kernel baru (jarang, butuh pertimbangan — ini dipakai semua proyek sibling):

1. Satu file baru di `src/`, flat (tidak bersarang).
2. Export dari `src/index.js` kalau memang perlu dipakai app-layer.
3. Tidak boleh bergantung pada DOM kalau kemampuan itu juga dipakai `nodejs/` (SSR) atau `reactnative/` — cek `PLAN.md` §1 untuk audit mana yang portable.

## PWA & service worker

`public/pwa.js` + `src/pwa.js` menyediakan `setupPwa(app, enabled)` — argumen kedua opsional:
`true` paksa nyala, `false` paksa mati (termasuk di produksi!), dikosongkan = otomatis ikut
`isLocalDev()` (mati di localhost, nyala di produksi). Jangan panggil
`registerServiceWorker()` langsung di dev. Detail lengkap: `README.md` §"PWA — SW mati
otomatis saat dev".

Tambah file JS/CSS baru yang harus ikut di-precache → jalankan `sekat sw` dari root folder ini
(CLI `sekat`, lihat `CLI/README.md` §`sekat sw`) untuk sinkronkan `SHELL` di `sw.js` dan
menaikkan versi `CACHE` otomatis — jangan edit array itu manual kalau `sekat` tersedia.

## Yang tidak dilakukan

- Menghapus fitur, halaman, atau file yang sudah ada tanpa permintaan.
- Mengirim CSS atau komponen bawaan dari `src/` — itu prinsip inti kernel ini.
- Menambah dependency npm/bundler — tidak ada build step, file statis biasa.
- Mengubah default mode router (`hash`) tanpa membaca `README-1.md` dulu (alasan kenapa `history` bukan default).
- Refactor besar yang tidak diminta.
- Memakai subagent untuk pekerjaan yang bisa dikerjakan di agen utama.

## Cara verifikasi

1. `node --check` pada setiap file JS yang diubah.
2. Buka `index.html` lewat server statis lokal (hash router jalan tanpa konfigurasi server apa pun) — cek console tidak ada error, tidak ada request 404.
3. Kalau menyentuh `sw.js`/PWA: cek DevTools → Application → Service Workers sesuai `README.md` §PWA sebelum menganggap selesai.

## Git

Commit hanya bila diminta. Jangan `reset --hard`, `clean`, force push tanpa izin eksplisit.

## Bacaan

- `README.md` — struktur modul, import map, Resource API, PWA, status implementasi.
- `README-1.md` — upgrade ke router mode `history`.
- `PLAN.md` — audit bagian kernel yang portable ke runtime lain (Electron/Node SSR/React Native).
