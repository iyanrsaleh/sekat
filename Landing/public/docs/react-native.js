export default {
  id: 'react-native',
  title: 'Runtime UI React Native',
  role: 'Runtime UI',
  lead: 'Logika kernel yang sama di aplikasi mobile native iOS dan Android. UI ditulis ulang sebagai komponen native.',
  body: `
    <div class="doc-block">
      <h2>Ringkasan</h2>
      <p>React Native memakai filosofi kernel Sekat, tetapi UI bukan HTML/CSS DOM — ia ditulis ulang sebagai komponen native. Yang disalin hanya bagian kernel murni JS tanpa DOM, seperti router, event, store, resource, dan HTTP.</p>
    </div>
    <div class="doc-grid">
      <div class="doc-card"><h3>Lokasi</h3><p><code>reactnative/</code></p></div>
      <div class="doc-card"><h3>Status</h3><p>Logic router dan resource cache diuji terisolasi di Node; belum dites di emulator/device.</p></div>
    </div>
    <div class="doc-block">
      <h2>Catatan penting</h2>
      <ul class="doc-list">
        <li>UI ditulis ulang sebagai komponen native, bukan render HTML.</li>
        <li>Modul kernel bergantung DOM (<code>page.js</code>, <code>dialog.js</code>) tidak dipakai.</li>
        <li>Navigasi memakai stack native (React Navigation), bukan hash router browser.</li>
      </ul>
    </div>
  `
};
