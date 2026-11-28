export default {
  id: 'backend-php',
  title: 'Backend PHP',
  role: 'Backend',
  lead: 'Backend PHP native dengan routing, controller, middleware, request/response eksplisit, dan query builder — tanpa framework.',
  body: `
    <div class="doc-block">
      <h2>Ringkasan</h2>
      <p>Backend Sekat PHP berdiri sendiri sebagai backend/API. Ia mengikuti konvensi yang sama dengan keluarga Sekat: kernel kecil, perilaku eksplisit, dan struktur <code>public/</code> (tampilan/entry) vs <code>vendor/</code> (logika/data) bila dibutuhkan.</p>
    </div>
    <div class="doc-grid">
      <div class="doc-card"><h3>Lokasi</h3><p><code>Backend/PHP/</code></p></div>
      <div class="doc-card"><h3>Status</h3><p>Berjalan, status <strong>1.3.0</strong>.</p></div>
    </div>
    <div class="doc-block">
      <h2>Fitur inti</h2>
      <ul class="doc-list">
        <li>Routing dan controller native.</li>
        <li>Middleware dan request/response eksplisit.</li>
        <li>Query builder / akses data tanpa ORM berat.</li>
        <li>Tanpa framework besar; dependency dikelola seperlunya.</li>
      </ul>
    </div>
  `
};
