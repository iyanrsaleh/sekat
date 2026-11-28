export default {
  id: 'javascript',
  title: 'Runtime UI JavaScript',
  role: 'Runtime UI',
  lead: 'Kernel UI browser murni. Tanpa CSS bawaan, tanpa komponen jadi — developer menulis HTML, CSS, dan perilaku sendiri di atas kernel.',
  body: `
    <div class="doc-block">
      <h2>Ringkasan</h2>
      <p>Proyek JavaScript adalah fondasi runtime UI Sekat. Kernel menyediakan routing, state, event, HTTP client, resource cache, dialog native, dan PWA — semua opsional dan dapat diimpor modular.</p>
    </div>
    <div class="doc-grid">
      <div class="doc-card"><h3>Lokasi</h3><p><code>javascript/</code></p></div>
      <div class="doc-card"><h3>Status</h3><p>Demo web lengkap, status <strong>3.0.0</strong>.</p></div>
    </div>
    <div class="doc-block">
      <h2>Fitur inti</h2>
      <ul class="doc-list">
        <li>Hash/history router, page lifecycle, 404.</li>
        <li>Store/state, event bus, utilitas DOM.</li>
        <li>HTTP client, resource cache, dialog <code>alert/confirm/prompt</code>.</li>
        <li>PWA: manifest, service worker, install prompt.</li>
        <li>Tanpa build step wajib; ESM native browser.</li>
      </ul>
    </div>
  `
};
