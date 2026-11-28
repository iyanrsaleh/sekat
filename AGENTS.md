# Aturan kerja agen — Keluarga Sekat

Berlaku untuk seluruh repo `SekatFramework` di tingkat root. Aturan ini mengikat
**lintas proyek**. Tiap proyek punya `AGENTS.md` dan `README.md` sendiri untuk
aturan internalnya — baca itu sebelum mengubah isi sebuah proyek. Aturan di sini
tidak menggantikan aturan lokal; keduanya berlaku.

## Peta keluarga

Lihat `README.md` di root untuk tabel lengkap. Ringkasannya:

- **Runtime** — `Sekat8/` (runtime JavaScript C++, server + desktop).
- **Backend** — `Backend/PHP/`, `Backend/Node/` (API JSON, padanan satu sama lain).
- **Varian UI** — `javascript/` (web/PWA), `nodejs/` (SSR), `electron/` (desktop),
  `reactnative/` (mobile).
- **Landing** — `Landing/`.
- **CLI** — `CLI/` (pemasang & pembuat proyek `sekat`, lintas-keluarga).

## Prinsip yang mengikat semua proyek

1. **Terpisah, bukan dibagi paksa.** Tiap proyek punya siklus hidup, dependency,
   dan repo sendiri. Bagian yang portable **disalin sekali** ke proyek tujuan,
   **tidak pernah diimpor lintas-repo**. Jangan menambah mekanisme berbagi kode
   baru (monorepo tooling, shared package, symlink lintas-proyek) tanpa persetujuan.
2. **Kernel/mesin, bukan framework yang mendikte tampilan.** Tampilan (`public/`,
   tema, komponen UI) selalu ditulis sendiri oleh developer. Jangan memaksakan
   CSS atau komponen bawaan.
3. **Nama mirip bukan berarti sama.** `Backend/Node/` (backend API) dan `nodejs/`
   (varian UI SSR) adalah dua proyek berbeda. `Sekat8` (runtime) dan `sekat`
   (CLI) adalah dua program berbeda. Jangan tertukar.
4. **Keputusan lintas-keluarga ditetapkan dari root.** Perubahan yang memengaruhi
   lebih dari satu proyek, atau memindahkan/menghapus folder milik bersama
   (mis. `CLI/`), adalah keputusan tingkat root — bukan ranah satu subfolder.

## Batas antar-proyek

- Jangan mengubah isi sebuah proyek demi memenuhi kebutuhan proyek lain. Kalau
  dua proyek perlu berbagi sesuatu, salin eksplisit dan catat asalnya.
- Folder `CLI/` adalah aset lintas-keluarga. Subperintahnya boleh berasal dari
  beberapa proyek (mis. PHP menyumbang `install/db/migrate/serve`), tetapi
  binary `sekat` dibangun dari satu rumah source di `CLI/`.
- Perubahan pada `Sekat8/` (runtime C++) mengikuti `Sekat8/BUILD.md` dan
  `Sekat8/README.md` — build-nya berat (V8 monolith), jangan dipicu tanpa alasan.

## Cara kerja

1. Pahami permintaan, lalu baca `README.md` dan `AGENTS.md` folder yang disentuh.
2. Untuk tugas besar atau satu modul: tulis rencana di `README.md` folder itu
   (masalah, keputusan, file yang disentuh) sebelum mengubah kode. Setelah selesai
   dan dicek, tandai `SUDAH DIEKSEKUSI`.
3. Tugas kecil yang sudah spesifik dikerjakan langsung.
4. Ubah hanya bagian yang diperlukan. Jangan refactor besar yang tidak diminta.
5. Cek hasilnya dengan cara verifikasi yang ditetapkan `AGENTS.md` proyek
   terkait (mis. `php -l`, `node --check`, test runner bawaan, atau build).

## Yang tidak dilakukan

- Menghapus fitur, berkas, atau aset yang sudah ada tanpa permintaan.
- Menambah dependency baru bila yang ada sudah cukup.
- Menaruh kata sandi, token, atau kredensial di kode. Baca dari lingkungan.
- Mengubah pola yang sudah disepakati suatu proyek tanpa persetujuan.
- Memakai subagent untuk pekerjaan yang bisa dikerjakan di agen utama.
- Memperlakukan aturan lokal satu proyek seolah mengikat seluruh keluarga.

## Git

Commit hanya bila diminta. Pesan commit menjelaskan alasan perubahan. Jangan
`reset --hard`, `clean`, force push, atau menghapus branch sebelum pengguna
menyetujuinya. Jangan amend kecuali diminta dan commit itu belum di-push.
