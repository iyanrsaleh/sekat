export default {
  id: 'electron',
  title: 'Runtime UI Electron',
  role: 'Runtime UI',
  lead: 'Kernel UI yang sama dibungkus menjadi aplikasi desktop native Windows, macOS, dan Linux.',
  body: `
    <div class="doc-block">
      <h2>Ringkasan</h2>
      <p>Proyek Electron menjalankan app-layer Sekat UI di dalam shell desktop. Karena Chromium menolak ES module lewat <code>file://</code>, Electron memakai server statis lokal agar modul ESM tetap berjalan normal.</p>
    </div>
    <div class="doc-grid">
      <div class="doc-card"><h3>Lokasi</h3><p><code>electron/</code></p></div>
      <div class="doc-card"><h3>Status</h3><p>Kode lolos <code>node --check</code> penuh; GUI belum dites langsung (tanpa display).</p></div>
    </div>
    <div class="doc-block">
      <h2>Catatan penting</h2>
      <ul class="doc-list">
        <li>PWA dihapus — Electron adalah installer native, bukan web install.</li>
        <li>Kernel <code>src/</code> disalin dari JavaScript; app-layer dibaca dari folder <code>javascript/</code>.</li>
        <li>Dialog native Electron bisa dipakai lewat bridge, dengan fallback ke dialog web.</li>
      </ul>
    </div>
  `
};
