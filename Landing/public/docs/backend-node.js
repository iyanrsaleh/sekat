export default {
  id: 'backend-node',
  title: 'Backend Node.js',
  role: 'Backend',
  lead: 'Backend Node.js native dengan kernel HTTP kecil, middleware, router, dan driver database — tanpa framework.',
  body: `
    <div class="doc-block">
      <h2>Ringkasan</h2>
      <p>Padanan Node.js untuk backend Sekat. Fokus pada API dan logika server dengan konvensi yang sama: eksplisit, kecil, dan mudah dipahami.</p>
    </div>
    <div class="doc-grid">
      <div class="doc-card"><h3>Lokasi</h3><p><code>Backend/Node/</code></p></div>
      <div class="doc-card"><h3>Status</h3><p>End-to-end ke MySQL sungguhan: migrasi, seed, auth, CRUD posts + slug, halaman permalink (OpenGraph/JSON-LD), ekspor CSV, upload file, proxy ke API eksternal nyata, rate limit, plus 21 skenario otomatis.</p></div>
    </div>
    <div class="doc-block">
      <h2>Fitur inti</h2>
      <ul class="doc-list">
        <li>Kernel HTTP kecil, middleware, router.</li>
        <li>Driver SQLite/MySQL/Postgres.</li>
        <li>Auth + role, rate limit, CSRF, upload, relasi, audit log, proxy.</li>
        <li>Database terpisah dari Backend PHP.</li>
      </ul>
    </div>
  `
};
