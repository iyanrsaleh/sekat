/**
 * Uji integrasi HTTP terhadap server yang SUDAH BERJALAN. Padanan vendor/bin/test.php.
 *
 *   node index.js &                      # jalankan server dulu di tab lain
 *   TEST_BASE=http://127.0.0.1:8000 node vendor/bin/test.js
 *
 * Beda dari PHP: tidak boot aplikasi in-process (PHP bisa karena satu
 * request = satu proses singkat; server Node adalah proses panjang terpisah),
 * jadi test ini murni HTTP client terhadap base URL di TEST_BASE.
 */
const BASE = process.env.TEST_BASE || 'http://127.0.0.1:8000';

let passed = 0;
let failed = 0;
const failures = [];

function assert(condition, label) {
  if (condition) {
    passed++;
  } else {
    failed++;
    failures.push(label);
  }
}

async function call(method, path, { body, token, headers = {} } = {}) {
  const response = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...headers, ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await response.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* bukan JSON, biarkan null */ }
  return { status: response.status, json, text };
}

const randomEmail = () => `test-${Date.now()}-${Math.floor(Math.random() * 10000)}@example.com`;

console.log(`Menguji ${BASE} ...\n`);

// --- System ---
{
  const r = await call('GET', '/api/ping');
  assert(r.status === 200 && r.json?.data?.pong === true, 'GET /api/ping -> 200 pong:true');
}
{
  const r = await call('GET', '/api/health');
  assert([200, 503].includes(r.status) && typeof r.json?.ok === 'boolean', 'GET /api/health -> 200/503 dengan ok boolean');
}
{
  const r = await call('GET', '/api/does-not-exist');
  assert(r.status === 404 && r.json?.error?.code === 'NOT_FOUND', 'GET /api/does-not-exist -> 404 NOT_FOUND');
}

// --- Auth: register, login, me ---
const email = randomEmail();
let accessToken = null;
{
  const r = await call('POST', '/api/auth/register', { body: { name: 'Test User', email, password: 'password123' } });
  assert(r.status === 201 && typeof r.json?.data?.access_token === 'string', 'POST /api/auth/register -> 201 + access_token');
  accessToken = r.json?.data?.access_token ?? null;
}
{
  const r = await call('POST', '/api/auth/register', { body: { name: 'Test User', email, password: 'password123' } });
  assert(r.status === 422 && r.json?.error?.code === 'EMAIL_TAKEN', 'POST /api/auth/register (email sama) -> 422 EMAIL_TAKEN');
}
{
  const r = await call('POST', '/api/auth/login', { body: { email, password: 'salah-password' } });
  assert(r.status === 401 && r.json?.error?.code === 'INVALID_CREDENTIALS', 'POST /api/auth/login (salah) -> 401 INVALID_CREDENTIALS');
}
{
  const r = await call('POST', '/api/auth/login', { body: { email, password: 'password123' } });
  assert(r.status === 200 && typeof r.json?.data?.access_token === 'string', 'POST /api/auth/login -> 200 + access_token');
}
{
  const r = await call('GET', '/api/me', { token: accessToken });
  assert(r.status === 200 && r.json?.data?.email === email, 'GET /api/me (auth) -> 200, email cocok');
}
{
  const r = await call('GET', '/api/me');
  assert(r.status === 401 && r.json?.error?.code === 'UNAUTHORIZED', 'GET /api/me (tanpa token) -> 401 UNAUTHORIZED');
}

// --- CSRF ---
{
  const r = await call('GET', '/api/csrf');
  assert(r.status === 200 && typeof r.json?.data?.token === 'string', 'GET /api/csrf -> 200 + token');
}

// --- Settings public ---
{
  const r = await call('GET', '/api/settings/public');
  assert(r.status === 200 && typeof r.json?.data === 'object', 'GET /api/settings/public -> 200');
}
{
  const r = await call('GET', '/api/settings');
  assert(r.status === 401, 'GET /api/settings (tanpa admin) -> 401');
}

// --- Posts CRUD (publik baca, admin tulis — user biasa harus 403 saat tulis) ---
{
  const r = await call('GET', '/api/posts');
  assert(r.status === 200 && Array.isArray(r.json?.data?.items), 'GET /api/posts -> 200 + items[]');
}
{
  const r = await call('POST', '/api/posts', { token: accessToken, body: { title: 'Judul uji coba', body: 'Isi uji coba' } });
  assert(r.status === 403 && r.json?.error?.code === 'FORBIDDEN', 'POST /api/posts (role user) -> 403 FORBIDDEN');
}
{
  const r = await call('POST', '/api/posts', { body: { title: 'ab', body: 'Isi' } });
  assert(r.status === 401, 'POST /api/posts (tanpa token) -> 401');
}

// --- Not found / method not allowed ---
{
  const r = await call('GET', '/api/posts/999999999');
  assert(r.status === 404, 'GET /api/posts/999999999 -> 404');
}
{
  // BUKAN 405: catch-all "/api/{path:.*}" (method '*') cocok duluan untuk
  // method apa pun sebelum Router sempat menyimpulkan 405 — perilaku yang
  // sama persis di PHP (urutan rute identik), bukan bug port Node ini.
  const r = await call('DELETE', '/api/ping');
  assert(r.status === 404 && r.json?.error?.code === 'NOT_FOUND', "DELETE /api/ping -> 404 (catch-all /api/* menang atas 405)");
}
{
  // Jalur yang BUKAN di bawah /api/* tidak punya catch-all method '*', jadi
  // 405 genuinely bisa diuji di sini (dashboard cuma daftar GET).
  const r = await call('DELETE', '/dashboard');
  assert(r.status === 405 && r.json?.error?.code === 'METHOD_NOT_ALLOWED', 'DELETE /dashboard -> 405 METHOD_NOT_ALLOWED');
}

// --- Proxy ---
{
  const r = await call('GET', '/api/alias-tidak-terdaftar/x');
  assert(r.status === 404, 'GET /api/alias-tidak-terdaftar/x -> 404 (bukan alias proxy valid)');
}

// --- Logout ---
{
  const r = await call('POST', '/api/auth/logout', { token: accessToken });
  assert(r.status === 204, 'POST /api/auth/logout -> 204');
}
{
  const r = await call('GET', '/api/me', { token: accessToken });
  assert(r.status === 401, 'GET /api/me (token sudah logout) -> 401');
}

console.log(`\n${passed} lolos, ${failed} gagal.`);
if (failed > 0) {
  console.log('\nGagal:');
  for (const label of failures) console.log(`  - ${label}`);
  process.exit(1);
}
process.exit(0);
