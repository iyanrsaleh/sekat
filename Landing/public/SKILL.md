# Landing — Sekat Framework (SPA Sekat JS)

Aturan untuk bekerja di folder `Landing/`. Tujuan folder ini: halaman yang memperkenalkan
Sekat Framework, dibangun sebagai **SPA ringan di atas kernel Sekat JS** — konsisten dengan
filosofi yang tertulis di `README.md` root.

## Peta konten

- Bagian **Backend** terpisah dari **Runtime UI** — jangan dicampur dalam satu daftar.
  Keduanya juga terpisah dari **Runtime Aplikasi** (Sekat8).
- Runtime Aplikasi (unggulan): Sekat8 (`Sekat8/`) — server + desktop dalam satu binary.
- Backend: PHP (`Backend/PHP/`, 1.3.0) dan Node.js (`Backend/Node/`, sudah tersedia).
- Runtime UI: JavaScript, Electron, Node.js SSR, React Native.
- Gunakan istilah **runtime**, bukan "varian", untuk menyebut target UI.
- Landing page itu sendiri bukan kartu proyek di daftar; ia halaman yang menampilkannya.

## Sumber kebenaran

- Isi dan klaim produk harus sesuai dengan `D:\SekatFramework\README.md`, struktur folder
  `Backend/` (`PHP/`, `Node/`), dan `Sekat8/README.md`.
- Jangan mengarang status, versi, atau fitur yang tidak tertulis di README/sumber proyek.
- Jangan menandai backend Node.js atau Sekat8 sebagai "rencana" — foldernya sudah ada;
  sebut sebagai tersedia tanpa mengarang versi atau status uji yang belum tercatat.
- Jika README berubah, halaman ini harus ikut diperbarui.

## Filosofi yang harus dijaga

- **Vanilla, tanpa dependency runtime**. Tidak ada bundler, framework UI, atau `node_modules`.
- **Kernel kecil / tidak ada UI framework dipaksakan**. Halaman ini adalah app-layer Sekat JS:
  halaman = fungsi `render(ctx)` yang mengembalikan string HTML; perilaku di `public/*.js`.
- **Tidak ada CSS bawaan framework** yang dikunci ke markup. Kelas di `assets/css/style.css`
  milik halaman ini, bukan kontrak publik.
- **Jangan import lintas-repo/proyek**. Kernel `src/` sudah tersalin ke `Landing/src/`;
  jangan mengimpor dari `javascript/` atau proyek lain.

## Struktur

```text
Landing/
  index.html          # shell: header, <div id="app"> + [data-sekat-view], footer, import map
  index.js            # entry ESM kernel (re-export src/index.js) — tidak dimuat index.html
  sw.js               # service worker (network-first + cache fallback), SHELL = daftar file nyata
  manifest.webmanifest
  assets/css/style.css   # gaya halaman (milik Landing, bebas diganti)
  assets/icons/*.svg     # ikon teknologi (php, nodedotjs, javascript, electron, react, sekat8)
  src/                # kernel Sekat JS (tersalin dari proyek JavaScript) — jangan diubah sembarangan
  public/
    main.js           # entry app: bikin UISekat, pasang routes + setup*
    routes.js         # daftar rute: /, /docs, /docs/:slug, /status, *
    nav.js            # sorot tautan aktif + scroll halus (data-scroll)
    reveal.js         # animasi reveal saat elemen masuk viewport (dipicu route:after)
    copy.js           # tombol salin blok kode (delegasi event)
    pwa.js, theme.js, loading.js
    pages/            # home.js, status.js, not-found.js, index.js (barrel)
    docs/             # index.js + registry.js + satu file per proyek
    SKILL.md          # aturan kerja folder ini
```

## Routing & perilaku

- Router mode **hash** (`#/...`) — nol konfigurasi server, jalan di static host mana pun.
- Tautan antar-rute wajib `data-link` (`href="#/docs/sekat8"`), bukan anchor `#id` biasa
  (anchor polos akan dicegat router dan dialihkan ke 404).
- Scroll ke bagian dalam halaman yang sama pakai `data-scroll="<id>"` (ditangani `nav.js`).
- Setiap rute selesai dirender memicu `route:after` — di sanalah `reveal.js` dan `nav.js`
  bekerja. Kode yang bergantung pada DOM halaman harus dipasang lewat event itu.

## Aturan implementasi

- Gunakan HTML semantik (`header`, `main`/`[data-sekat-view]`, `section`, `footer`, `nav`).
- Jaga aksesibilitas dasar: hierarki heading, label/`aria-label` pada kontrol ikon, kontras
  warna cukup, hormati `prefers-reduced-motion`.
- Responsif: setiap grid multi-kolom wajib punya fallback 1 kolom di `@media`. Tidak boleh
  horizontal scroll pada viewport umum.
- Jangan pakai emoji sebagai ikon UI kecuali diminta user.
- Jangan menambah dependency eksternal (CDN font/framework/icon) tanpa alasan jelas; utamakan
  font sistem dan aset lokal.
- Halaman tetap terbaca tanpa JS (perilaku progresif).
- Ikon teknologi di-`<img src="./assets/icons/*.svg">` (path relatif dari root `Landing/`).

## Cara verifikasi

- Buka/pratinjau halaman ini lewat server preview (hard-refresh sekali agar SW versi baru aktif).
- Cek visual: hero, peta kernel, bagian unggulan, kartu proyek, blok kode, daftar status, footer.
- Cek interaksi: tombol tema, tombol salin, navigasi, tombol install PWA, scroll `data-scroll`.
- Cek responsif di lebar sempit (~360px) dan lebar desktop.
- Cek console browser: tidak ada error; cek juga tidak ada request 404.

## Saat menambah konten

- Tambah proyek/fitur hanya jika ada di sumber resmi repo.
- Tambah file JS baru → daftarkan juga di SHELL `sw.js` agar ikut di-precache.
- Gunakan bahasa Indonesia yang jelas dan ringkas, konsisten dengan README.
- Contoh kode harus bisa dipahami dan tidak menyesatkan; jika menyalin dari README, pastikan
  masih akurat.
