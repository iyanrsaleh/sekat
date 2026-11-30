# Sekat UI — Desktop (Electron)

Proyek terpisah (bukan folder di repo `sekatjs`) sesuai `PLAN.md` §3 di `sekatjs`.

## Apa yang disalin apa adanya

Seluruh isi `app/` = salinan `index.html`, `index.js`, `assets/`, `public/`, `src/` dari
`sekatjs` — **tidak ada baris kode app yang diubah**, kecuali bagian PWA yang sengaja dihapus
dan import map `sekat`/`sekat/pages` (lihat masing-masing di bawah). Electron = Chromium +
Node.js, jadi `<dialog>` native, router hash, semua tetap valid persis seperti di browser.

Satu-satunya yang beda: `main.js` (proses utama Electron) dan `package.json` — keduanya baru,
tidak ada padanan di `sekatjs` karena itu konsep khusus Electron.

## Kenapa ada server lokal, bukan `loadFile()` langsung

`app/` 100% ESM (`import`/`export` di semua file). Chromium **menolak** memuat
`<script type="module">` lewat protokol `file://` (dianggap origin unik, kena CORS) — jadi
`BrowserWindow` tidak bisa langsung `loadFile('app/index.html')`.

`main.js` menjalankan server statis lokal kecil (gaya sama seperti `scripts/dev.mjs` yang dulu
ada di `sekatjs`) di `127.0.0.1` port acak, lalu `loadURL()` ke situ. Konsekuensinya: window
Electron sebenarnya memuat `http://127.0.0.1:<port>/index.html`, bukan `file://`.

## PWA (manifest, Install button, `pwa.js`) sengaja TIDAK disalin

Electron sendiri sudah jadi "installer native" — prompt "Install" ala PWA tidak relevan dan
cuma membingungkan di app desktop. Jadi, berbeda dari `sw.js` (lihat di bawah), bagian PWA
dihapus total dari `app/`, bukan cuma dibiarkan gagal diam-diam:

- `<link rel="manifest">` dan `<button id="install-button">` dihapus dari `app/index.html`.
- Import + panggilan `setupPwa(app)` dihapus dari `app/public/main.js`.
- File `app/public/pwa.js`, `app/manifest.webmanifest`, `app/src/pwa.js` dihapus (tidak disalin).
- `app/src/index.js` tidak lagi re-export `registerServiceWorker`/`createInstallPrompt`.

(Halaman docs `app/public/docs/pwa.js` masih ada dan masih menjelaskan fitur PWA secara konsep
— itu konten dokumentasi umum tentang sekatjs, bukan kode yang dieksekusi di app ini, jadi
dibiarkan apa adanya kecuali diminta diubah.)

Konsekuensinya: toggle dev/produksi `setupPwa(app, enabled)` (`true`/`false`/otomatis lewat
`isLocalDev()`) yang didokumentasikan di `README.md` proyek `sekatjs` **tidak berlaku di sini**
— bukan karena dimatikan lewat argumen, tapi karena seluruh `setupPwa`/`pwa.js`/SW memang tidak
ada sama sekali di `app/`. Tidak ada yang perlu dikembalikan atau disetel sebelum packaging.

## `sw.js` sengaja TIDAK disalin

Karena dimuat lewat `http://127.0.0.1` (bukan `file://`), `location.protocol` jadi `http:` —
relevan untuk alasan yang sama dengan PWA di atas: guard lama di `pwa.js` cuma cek
`location.protocol.startsWith('http')`, jadi server lokal ini saja sudah cukup membuat
`registerServiceWorker()` berhasil mendaftar walau di app desktop kalau PWA tidak dihapus
total. Sebagai lapis kedua yang sekarang jadi tidak krusial (karena PWA sudah dihapus), `sw.js`
juga tetap tidak ikut disalin.

## Import map: `sekat` / `sekat/pages`

`app/index.html` punya `<script type="importmap">` yang memetakan `"sekat"` ke
`./src/index.js` dan `"sekat/pages"` ke `./public/pages/index.js` — fitur native Chromium,
bukan build step. Jadi `public/main.js`, `public/api.js`, dan halaman-halaman di
`public/pages/*.js` import lewat `'sekat'`/`'sekat/pages'`, bukan path relatif panjang ke
`src/index.js`. Target resolusinya tetap modul yang sama di `file://` yang sudah diblokir CORS seperti
dijelaskan di atas — import map tidak mengubah itu, cuma soal spesifier mana yang dipetakan ke
mana, jadi tetap butuh server lokal yang sudah ada ini. Sama persis polanya dengan proyek
sibling `javascript/`.

## Menjalankan

```bash
npm install
npm start
```

## Packaging

Belum disiapkan di sini — `electron-builder`/`electron-forge` (dev dependency proyek ini
sendiri, bukan `sekatjs`) bisa ditambah kapan pun saat mau bikin installer.
