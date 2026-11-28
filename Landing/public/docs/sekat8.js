export default {
  id: 'sekat8',
  title: 'Sekat8',
  role: 'Runtime Aplikasi',
  lead: 'Runtime aplikasi JavaScript mandiri — server dan desktop dalam satu binary. Unggulan keluarga Sekat Framework.',
  body: `
    <div class="doc-block">
      <h2>Ringkasan</h2>
      <p>Sekat8 adalah runtime mandiri, bukan Node.js dan bukan browser. Ia memakai <strong>Google V8</strong> sebagai mesin JavaScript, <strong>libuv</strong> sebagai event loop, dan ditulis dalam <strong>C++17</strong>. Pengembang cukup menulis HTML, CSS, JavaScript, dan JSON.</p>
    </div>
    <div class="doc-grid">
      <div class="doc-card"><h3>Lokasi</h3><p><code>Sekat8/</code> · binary <code>sekat8.exe</code> (Windows) / <code>sekat8</code> (Linux)</p></div>
      <div class="doc-card"><h3>Status</h3><p>Binary Windows dan Linux sudah dibangun. Rilis Linux v0.2.2 tercatat di <code>Sekat8/README.md</code>.</p></div>
    </div>
    <div class="doc-block">
      <h2>CLI</h2>
      <pre class="code-block"><code>sekat8 init        <span class="tok-c"># buat proyek baru</span>
sekat8 start       <span class="tok-c"># jalankan server</span>
sekat8 dev         <span class="tok-c"># mode development + live reload</span>
sekat8 window      <span class="tok-c"># buka jendela desktop</span>
sekat8 package     <span class="tok-c"># buat folder distribusi siap kirim</span></code></pre>
    </div>
    <div class="doc-block">
      <h2>Fitur utama</h2>
      <ul class="doc-list">
        <li><strong>Server</strong> — HTTP, routing, static file, WebSocket, HTTPS, modul built-in.</li>
        <li><strong>Desktop</strong> — WebView2, bridge <code>window.sekat8</code>, dialog, tray, notifikasi.</li>
        <li><strong>Data</strong> — modul <code>db</code> untuk SQLite, PostgreSQL, dan MySQL.</li>
        <li><strong>Distribusi</strong> — <code>sekat8 package</code> menghasilkan folder yang bisa langsung dikirim.</li>
      </ul>
    </div>
  `
};
