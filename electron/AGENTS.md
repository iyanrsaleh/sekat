# Aturan kerja agen — Sekat UI (Electron)

Berlaku untuk setiap perubahan di folder ini. Proyek terpisah (bukan folder di dalam
`javascript/`) yang membungkus demo web `javascript/` jadi aplikasi desktop lewat Electron.
Baca `README.md` dulu — terutama alasan server lokal dan kenapa PWA/SW dihapus total, sebelum
mengubah apa pun.

## Pembagian kerja

| Bagian | Tugas |
| --- | --- |
| `app/` | Salinan `index.html`, `index.js`, `assets/`, `public/`, `src/` dari `javascript/` — **apa adanya**, kecuali bagian PWA (dihapus) dan import map (disesuaikan). |
| `main.js` | Proses utama Electron — jalankan server statis lokal, `loadURL()` ke situ. Tidak ada padanan di `javascript/`. |
| `package.json` | Baru, konsep khusus Electron (dev dependency `electron`). |

Aturan yang mengikat:

1. `app/` adalah salinan, bukan import — kalau `javascript/` berubah dan perubahan itu relevan di sini, salin ulang manual bagian yang berubah, catat di komentar/README kalau menyimpang.
2. Jangan `loadFile()` langsung ke `app/index.html` — Chromium menolak `<script type="module">` lewat `file://`. Server lokal di `main.js` adalah solusinya, jangan dihapus.
3. **PWA tidak boleh ditambah balik** tanpa persetujuan eksplisit: `<link rel="manifest">`, `<button id="install-button">`, `public/pwa.js`, `manifest.webmanifest`, `src/pwa.js`, dan re-export `registerServiceWorker`/`createInstallPrompt` dari `src/index.js` semua sengaja dihapus — Electron sudah jadi "installer native" sendiri.
4. `sw.js` juga sengaja tidak disalin (lapis kedua yang jadi tidak krusial setelah PWA dihapus total). `sekat sw` (CLI) **tidak berlaku di sini** — proyek ini memang tidak punya `sw.js` sama sekali, bukan dimatikan lewat argumen.

## Cara menambah fitur

Fitur app-layer (halaman, komponen, state): kerjakan dulu di `javascript/`, lalu salin manual
bagian yang relevan ke `app/` — ikuti pola "disalin apa adanya" yang sudah ada. Fitur khusus
Electron (bridge native, menu, dialog OS): di `main.js`, bukan di `app/`.

## Yang tidak dilakukan

- Menambahkan kembali PWA/manifest/`sw.js` tanpa permintaan eksplisit.
- Mengubah `app/` jadi import dari `javascript/` (melanggar prinsip "terpisah, bukan dibagi paksa").
- Menambah dependency produksi di luar `electron` tanpa alasan kuat.
- Refactor besar yang tidak diminta.
- Memakai subagent untuk pekerjaan yang bisa dikerjakan di agen utama.

## Cara verifikasi

1. `node --check` pada file JS yang diubah (di `app/` maupun `main.js`).
2. `npm install && npm start` — jendela harus terbuka dan memuat `http://127.0.0.1:<port>/index.html`, bukan error CORS `file://`.
3. Kalau tidak ada display di lingkungan ini (seperti CI headless), cukup verifikasi kode lolos `node --check` dan laporkan dengan jelas bahwa GUI belum dites langsung.

## Git

Commit hanya bila diminta. Jangan `reset --hard`, `clean`, force push tanpa izin eksplisit.

## Bacaan

- `README.md` — apa yang disalin apa adanya, alasan server lokal, detail penghapusan PWA/SW, import map.
- `../javascript/README.md` — sumber konten `app/` yang disalin ke sini.
