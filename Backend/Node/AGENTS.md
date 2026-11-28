# Aturan kerja agen — Sekat Backend (Node.js)

Padanan Node.js dari `Backend/PHP`. Baca `README.md` di folder ini dulu — terutama tabel
"Yang SENGAJA beda dari PHP" dan "Kuirk yang diwariskan apa adanya" sebelum mengubah apa pun,
supaya tidak salah mengira perilaku yang sudah disengaja sebagai bug.

## Pembagian kerja

Sama persis filosofi `Backend/PHP`: `public/` = frontend (HTML/CSS/JS, tidak ada kode
server), `vendor/` = backend (Node). Jangan taruh logic server di `public/`, jangan kirim
HTML dari controller API (cuma `Response.json`/`Response.error`).

## Sumber kebenaran

- Kontrak API (format respons, daftar endpoint, kode error) mengikuti `Backend/PHP/README.md`
  §5 — bukan diduplikasi di sini. Kalau kontrak PHP berubah dan proyek ini dimaksudkan tetap
  sejajar, baca dulu bagian itu sebelum menambah/mengubah endpoint di sini.
- `README.md` folder ini adalah sumber kebenaran untuk apa yang SENGAJA beda dari PHP.

## Cara menambah fitur (sama seperti PHP: cukup Model)

1. Buat `vendor/src/Model/<nama>.js` lewat `defineModel({ table, fields, ... })`.
2. Daftarkan di `vendor/config/models.js` (tambahkan ke objek `models`).
3. Jalankan `npm run migrate` DUA KALI kalau Model baru pakai `softDelete: true` (lihat
   "Kuirk" di README — kolom `deleted_at` baru masuk di jalan kedua).

Endpoint kustom di luar CRUD: tambahkan di `vendor/config/routes.js`, pola
`router.get('/api/...', (p, r) => controller.method(p, r), [middleware...])` — SEBELUM baris
`router.any('/api/{path:.*}', ...)` (catch-all), kalau tidak akan ketangkap situ duluan.

## Yang tidak dilakukan

- Menambah dependency npm selain `mysql2` tanpa alasan sekuat itu (lihat README §"Satu-satunya
  dependency"). Kalau butuh sesuatu yang biasanya pakai Express/bcrypt/dll, cek dulu apakah
  modul `node:*` bawaan bisa — pola yang dipakai konsisten di seluruh `vendor/src/Core/`.
- Membuat ulang wizard `/install` interaktif — keputusan sadar, lihat README.
- Mengubah database default proyek ini (`framework_node`) jadi sama dengan punya PHP
  (`framework`) — keduanya harus tetap terpisah.
- Refactor besar yang tidak diminta.

## Cara verifikasi

1. `node --check` pada file yang diubah (atau cari semua: lihat riwayat commit untuk pola
   loop-nya).
2. `npm run migrate` lalu `npm run seed` (aman dijalankan ulang — idempotent).
3. `npm start` di satu terminal, lalu `TEST_BASE=http://127.0.0.1:8000 npm test` di terminal
   lain — 21 skenario harus lolos semua.
4. Fitur baru: uji manual lewat `curl` dulu (lihat pola di README §"Terverifikasi jalan
   nyata") sebelum dianggap selesai — jangan cuma modal lolos sintaks.

## Git

Commit hanya bila diminta. Jangan `reset --hard`, `clean`, force push tanpa izin eksplisit.
