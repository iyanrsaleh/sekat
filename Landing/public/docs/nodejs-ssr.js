export default {
  id: 'nodejs-ssr',
  title: 'Runtime UI Node.js SSR',
  role: 'Runtime UI',
  lead: 'Render sisi server tanpa DOM. HTML utuh sampai ke browser — SEO dan first-paint lebih cepat.',
  body: `
    <div class="doc-block">
      <h2>Ringkasan</h2>
      <p>Proyek Node.js SSR merender halaman Sekat JS di server. Kernel dan halaman <code>render(ctx)</code> dari proyek JavaScript dapat dipakai ulang; outputnya string HTML yang dikirim lewat <code>node:http</code> polos.</p>
    </div>
    <div class="doc-grid">
      <div class="doc-card"><h3>Lokasi</h3><p><code>nodejs/</code></p></div>
      <div class="doc-card"><h3>Status</h3><p>End-to-end: <code>node server.js</code> + <code>curl</code> ke semua rute, termasuk fetch sungguhan saat render <code>/news</code>. PWA minimal (manifest, service worker) ikut diverifikasi.</p></div>
    </div>
    <div class="doc-block">
      <h2>Catatan penting</h2>
      <ul class="doc-list">
        <li>Tidak ada DOM; jangan pakai <code>document</code>/<code>window</code> di modul render.</li>
        <li>Link memakai path nyata, bukan hash <code>#/...</code>.</li>
        <li>Data fetch bisa dilakukan saat render, lalu HTML dikirim sudah terisi.</li>
      </ul>
    </div>
  `
};
