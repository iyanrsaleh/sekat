# Sekat — Node.js sebagai Backend API

Padanan penuh `Backend/PHP` — backend API JSON yang sama kontraknya (routing, Model-driven
CRUD, auth Bearer token + role, rate limit, CSRF, soft delete, upload, relasi, audit log,
API token klien, proxy), ditulis ulang di Node.js. Proyek terpisah sendiri (repo/siklus hidup
sendiri), bukan folder di dalam `Backend/PHP`, konsisten dengan filosofi satu kernel banyak
runtime di `README.md` root `SekatFramework`.

**Terverifikasi jalan nyata** (bukan cuma lolos sintaks): migrasi dijalankan 2x ke MySQL lokal
(`127.0.0.1:3310`, database terpisah `framework_node` — tidak menyentuh `framework` milik
PHP), seed data, lalu server sungguhan diuji dengan `curl` untuk: login, CRUD posts lengkap
(create/slug otomatis/update/soft delete), halaman permalink (OpenGraph + JSON-LD), ekspor
CSV, upload file biner (PNG asli, byte-for-byte cocok saat diambil ulang), pengaturan
(settings), token API klien, proxy ke API eksternal sungguhan (`jsonplaceholder.typicode.com`),
rate limit login (429 setelah kuota habis), dan 21 skenario otomatis di `vendor/bin/test.js`.

## Struktur (identik filosofinya dengan Backend/PHP)

```text
Backend/Node/
├── public/                     # FRONTEND — tempat kerja user (HTML/CSS/JS, TIDAK ada kode server)
│   ├── theme/                  # kulit situs publik (index, 404, assets/css)
│   ├── dashboard/               # area admin (placeholder, isi sendiri)
│   └── assets/js/               # skrip pengikat API
├── vendor/                     # BACKEND (Node)
│   ├── bootstrap.js             # load .env, set timezone proses
│   ├── public/index.js          # header keamanan + CSP per path + router + aset statis
│   ├── src/
│   │   ├── Core/                 # Router, Request, Response, ErrorHandler, Database, Model,
│   │   │                         # Schema, RateLimiter, Cache, Mailer, HtmlPages, OpenGraph,
│   │   │                         # Partials, Role, Validator, Settings, Exporter, Queue,
│   │   │                         # GoogleIdToken, Env, staticAssets
│   │   ├── Controller/           # Resource, Page, Permalink, Dashboard, System, Auth, Me,
│   │   │                         # Csrf, Upload, Proxy, ApiToken, Settings, PostSearch
│   │   ├── Repository/           # Crud, User, Token, EmailToken, ApiToken, Audit, Setting,
│   │   │                         # passwordHash
│   │   ├── Model/                # Post, User, AuthToken, AuditLog, EmailToken, ApiToken,
│   │   │                         # ApiGrant, Setting
│   │   ├── Middleware/           # Auth, RequireRole, RateLimit, Csrf, ApiToken, OptionalAuth,
│   │   │                         # PublicReadGate
│   │   └── Proxy/                # ProxyClient
│   ├── config/                  # app, database, models, routes, roles, proxy, upstreams, mail, oauth
│   ├── database/migrations/     # SQL manual opsional (kosong — lihat §"Model-driven" di bawah)
│   ├── bin/                      # migrate, seed, purge, test
│   ├── templates/                # permalink.html
│   └── storage/                  # logs, uploads (per tahun/bulan), cache, mail, queue
├── index.js                     # SATU pintu masuk: bootstrap + server node:http sungguhan
├── package.json                 # satu-satunya dependency: mysql2
└── README.md
```

## Satu-satunya dependency npm: `mysql2`

Semua proyek lain di keluarga `SekatFramework` sengaja nol-dependency. Di sini **tidak
mungkin** — Node, beda dari PHP+PDO, tidak punya driver MySQL built-in. `mysql2` dipilih
karena cuma itu yang genuinely tidak terhindarkan; tidak ada dependency lain yang ditambah
"demi gampang" (lihat daftar di bawah, semua yang biasanya orang pakai Express/bcrypt/dll
untuk itu malah ditulis sendiri pakai modul `node:*` bawaan).

## Yang direplikasi penuh dari PHP

- **Routing**: `{nama}`/`{nama:regex}` (termasuk `{path:.*}`), middleware chain, 405 vs 404,
  envelope respons `{ok,data}` / `{ok:false,error:{code,message}}` — identik.
- **Model-driven CRUD**: definisikan Model (`vendor/src/Model/*.js`), daftarkan di
  `vendor/config/models.js`, jalankan `npm run migrate` — endpoint `/api/{resource}` langsung
  ada. Validasi, slug otomatis dari title, unique check, soft delete, relasi
  `belongsTo`/`hasMany` lewat `?with=`, foreign key otomatis — semua jalan sama seperti PHP.
- **Auth**: register/login/refresh/logout, verifikasi email, reset password, role
  `user`/`admin`, token Bearer (hash SHA-256, access 7 hari / refresh 90 hari), Google
  Sign-In (ID token RS256).
- **Keamanan**: header otomatis (`X-Content-Type-Options`, CSP per path — beda untuk
  `/signin`+`/signup` vs `/dashboard` vs lainnya, sama seperti PHP), rate limit file-based,
  CSRF double-submit cookie, token API klien (`NX_...` + grant per resource).
- **Upload**: sniff MIME dari byte asli file (bukan percaya header), nama file diacak,
  disimpan per tahun/bulan, akses cuma lewat endpoint proxy.
- **Proxy**: `/api/{alias}/{path}` diteruskan ke upstream tanpa membocorkan host asli.
- **Permalink**: segmen URL yang cocok slug Model menampilkan halaman tautan dengan
  OpenGraph + JSON-LD lengkap (lihat hasil uji di atas).
- **Ekspor CSV & XLSX** — termasuk XLSX asli (bukan placeholder): ZIP writer minimal ditulis
  sendiri (method "store", CRC32 dari `node:zlib`) karena Node tidak punya `ZipArchive`
  bawaan seperti PHP. Sudah diverifikasi `unzip -t` + isi `sheet1.xml`-nya benar.

## Yang SENGAJA beda dari PHP (dan kenapa)

| Hal | PHP | Node (di sini) | Kenapa |
|---|---|---|---|
| Hash password | `password_hash()` (bcrypt) | `scrypt` (`node:crypto` built-in) | Node tak punya bcrypt bawaan; nambah dependency npm cuma untuk ini melanggar prinsip minimal. Tabel `users` juga terpisah dari PHP, jadi tidak masalah format hash beda. |
| Web server | Apache + `.htaccess` | `node:http` langsung (`index.js`) | Node tidak jalan di belakang Apache. `vendor/src/Core/staticAssets.js` menggantikan peran `RewriteCond %{REQUEST_FILENAME} -f` (file fisik di `public/` disajikan apa adanya, di luar router). |
| Installer `/install` interaktif | Ada (`InstallController`, `EnvironmentWriter`) | **Tidak dibuat** | Wizard konfigurasi interaktif adalah tooling onboarding, bukan kontrak API inti. Konfigurasi di sini cukup `.env` + `npm run migrate` — pola yang sama dipakai proyek `nodejs/` (SSR) di keluarga ini. |
| `ImageResizer`, `GoogleIdToken::profileFromCode` | Ada di kode, tapi **tidak dipanggil di mana pun** (diverifikasi lewat grep) | Tidak diport | Dead code di PHP-nya sendiri — tidak ada gunanya diikutkan. |
| Database default | `framework` | `framework_node` | Supaya tidak bentrok/menimpa data `Backend/PHP` yang sudah berjalan di mesin yang sama. |
| Proxy HTTP client | curl dengan fallback socket manual | `fetch()` bawaan Node | Node 18+ sudah punya `fetch()`; tidak perlu menulis ulang socket HTTP seperti PHP (yang tidak punya `fetch()`/`curl` library-independent). |
| Verifikasi JWT Google | Rakit DER/PEM manual dari JWK | `crypto.createPublicKey({format:'jwk'})` | Node punya dukungan JWK native; jauh lebih ringkas dan tidak kalah aman. |

## Yang TIDAK diuji end-to-end (butuh kredensial nyata, sama seperti catatan PHP)

- **SMTP sungguhan** (`vendor/src/Core/mailer.js` punya jalur SMTP mentah lewat
  `node:net`/`node:tls`, AUTH LOGIN + STARTTLS) — tanpa `MAIL_HOST`, email jatuh ke outbox
  `vendor/storage/mail/*.eml` (ini JALUR yang teruji, dipakai saat `register`/
  `forgot-password` di tes manual).
- **Google Sign-In sungguhan** (`verifyGoogleIdToken`) — butuh `credential` ID token asli dari
  alur login Google beneran dan `GOOGLE_CLIENT_ID` valid.

## Kuirk yang diwariskan apa adanya dari PHP (bukan bug Node)

- **Migrasi pertama pada tabel dengan `softDelete:true` (mis. `posts`) belum punya kolom
  `deleted_at`** — baru ditambah di jalan migrate KEDUA (karena `ALTER TABLE` hanya terjadi di
  cabang "tabel sudah ada"). Jalankan `npm run migrate` dua kali pada instalasi baru. Ini
  perilaku `Schema::sync()` di PHP juga, direplikasi apa adanya demi kesetiaan port.
- **`DELETE /api/ping` (dan method salah lain ke `/api/*`) balas 404, bukan 405** — catch-all
  `/api/{path:.*}` (method `*`) cocok duluan sebelum Router sempat menyimpulkan
  `METHOD_NOT_ALLOWED`, karena urutan registrasi rute. Sama persis di PHP (urutan rute
  identik). 405 genuinely bisa diuji di jalur non-`/api/*` (lihat `vendor/bin/test.js`).

## Menjalankan

```bash
npm install
cp .env.example .env        # isi DB_PASS, dsb.
npm run migrate             # jalankan 2x pada instalasi baru (lihat "Kuirk" di atas)
npm run seed                # admin@example.com / admin123 + 2 post contoh
npm start                   # http://127.0.0.1:8000
```

Uji integrasi (server harus sudah jalan di tab lain):

```bash
TEST_BASE=http://127.0.0.1:8000 npm test
```

## Kontrak API

Sama persis dengan `Backend/PHP/README.md` §5 (format respons, daftar endpoint, kode error) —
tidak diulang di sini supaya tidak ada dua sumber kebenaran yang bisa berbeda. Baca README
itu untuk kontrak lengkapnya; satu-satunya beda nyata ada di tabel "Yang SENGAJA beda" di atas.

## Yang sengaja tidak dibuat

- Wizard `/install` interaktif (lihat tabel di atas).
- Template engine, server-side rendering untuk situs publik — `public/theme/` dan
  `public/dashboard/` tetap HTML/CSS/JS polos yang kamu tulis sendiri, sama seperti PHP.
- Panel admin siap pakai — `public/dashboard/index.html` di sini cuma placeholder.
