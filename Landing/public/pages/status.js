export default function statusPage() {
  return `
    <section class="section wrap page-section">
      <div class="section-head">
        <p class="eyebrow">Status</p>
        <h1>Transparan soal apa yang sudah jalan.</h1>
        <p class="section-lead">Setiap proyek diuji pada tingkat yang berbeda. Ini catatan jujurnya — bukan janji roadmap.</p>
      </div>
      <ul class="status-list">
        <li>
          <span class="check" aria-hidden="true">✓</span>
          <div><strong>Sekat8</strong> — runtime aplikasi unggulan; binary Windows dan Linux sudah dibangun, rilis Linux v0.2.2 tercatat di <code>Sekat8/README.md</code>.</div>
        </li>
        <li>
          <span class="check" aria-hidden="true">✓</span>
          <div><strong>Backend PHP</strong> — berjalan, status 1.3.0.</div>
        </li>
        <li>
          <span class="check" aria-hidden="true">✓</span>
          <div><strong>Backend Node.js</strong> — diuji end-to-end ke MySQL sungguhan: migrasi, seed, auth, CRUD posts + slug, halaman permalink (OpenGraph/JSON-LD), ekspor CSV, upload file, proxy ke API eksternal nyata, rate limit, plus 21 skenario otomatis.</div>
        </li>
        <li>
          <span class="check" aria-hidden="true">✓</span>
          <div><strong>JavaScript</strong> — demo web lengkap, status 3.0.0.</div>
        </li>
        <li>
          <span class="check" aria-hidden="true">✓</span>
          <div><strong>Node.js SSR</strong> — diuji end-to-end: <code>node server.js</code> + <code>curl</code> ke semua rute, termasuk fetch sungguhan saat render <code>/news</code>. PWA minimal (manifest, service worker) ikut diverifikasi.</div>
        </li>
        <li>
          <span class="check" aria-hidden="true">✓</span>
          <div><strong>Electron</strong> — kode lolos <code>node --check</code> penuh; GUI belum dites langsung (tanpa display).</div>
        </li>
        <li>
          <span class="check" aria-hidden="true">✓</span>
          <div><strong>React Native</strong> — logic router dan resource cache diuji terisolasi di Node; belum dites di emulator/device.</div>
        </li>
      </ul>
    </section>
  `;
}
