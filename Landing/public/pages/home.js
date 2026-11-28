export default function home() {
  return `
    <section class="hero wrap">
      <div class="hero-copy">
        <p class="eyebrow">Keluarga Sekat · Backend + runtime UI + aplikasi</p>
        <h1>Satu <em>kernel</em>,<br>banyak cara membangun.</h1>
        <p class="lead">
          Sekat Framework adalah keluarga proyek yang berdiri sendiri: backend PHP dan
          Node.js, empat runtime UI - JavaScript, Electron, Node.js SSR, dan React Native -
          serta unggulannya, <strong>Sekat8</strong>, runtime aplikasi JavaScript dalam satu
          binary. Yang dibagi bukan kode, melainkan konvensi: kernel kecil, tanpa CSS
          bawaan, dan developer menulis semuanya sendiri.
        </p>
        <a class="flagship-pill" href="#/docs/sekat8" data-link>
          <span class="pill-tag">Unggulan</span>
          <span>Sekat8 - runtime aplikasi server + desktop, satu binary</span>
        </a>
        <div class="cta">
          <a class="btn btn-primary" href="#/docs/sekat8" data-link>Lihat Sekat8</a>
          <a class="btn btn-ghost" href="#/" data-scroll="proyek">Lihat proyek</a>
        </div>

      </div>

      <div class="kernel-map" aria-label="Peta kernel, runtime aplikasi, backend, dan runtime UI">


        <div class="map-group">
          <p class="map-label">Runtime Aplikasi</p>
          <ul class="kernel-nodes">
            <li><img class="tech-icon" src="./assets/icons/sekat8.svg" alt="" aria-hidden="true" width="20" height="20"><b>Sekat8</b><small>server + desktop, satu binary</small></li>
          </ul>
        </div>

        <div class="map-group">
          <p class="map-label">Backend</p>
          <ul class="kernel-nodes">
            <li><img class="tech-icon" src="./assets/icons/php.svg" alt="" aria-hidden="true" width="20" height="20"><b>PHP</b><small>1.3.0 · berjalan</small></li>
            <li><img class="tech-icon" src="./assets/icons/nodedotjs.svg" alt="" aria-hidden="true" width="20" height="20"><b>Node.js</b><small>end-to-end</small></li>
          </ul>
        </div>

        <div class="map-group">
          <p class="map-label">Runtime UI</p>
          <ul class="kernel-nodes">
            <li><img class="tech-icon" src="./assets/icons/javascript.svg" alt="" aria-hidden="true" width="20" height="20"><b>JavaScript</b><small>web / PWA</small></li>
            <li><img class="tech-icon" src="./assets/icons/electron.svg" alt="" aria-hidden="true" width="20" height="20"><b>Electron</b><small>desktop</small></li>
            <li><img class="tech-icon" src="./assets/icons/nodedotjs.svg" alt="" aria-hidden="true" width="20" height="20"><b>Node.js SSR</b><small>server render</small></li>
            <li><img class="tech-icon" src="./assets/icons/react.svg" alt="" aria-hidden="true" width="20" height="20"><b>React Native</b><small>mobile</small></li>
          </ul>
        </div>
      </div>
    </section>

    <section id="sekat8" class="section wrap">
      <div class="flagship">
        <div class="flagship-copy">
          <p class="section-kicker">Unggulan keluarga Sekat</p>
          <h2>Sekat8 - runtime aplikasi JavaScript mandiri</h2>
          <p class="section-lead">
            Sekat8 adalah unggulan Sekat Framework: server dan desktop dalam
            <strong>satu binary</strong>. Google V8 sebagai mesin JS, libuv sebagai event
            loop, ditulis dalam C++17. Pengembang cukup menguasai HTML, CSS, JavaScript,
            dan JSON.
          </p>
          <ul class="feature-chips" aria-label="Fitur utama Sekat8">
            <li>V8 + libuv</li>
            <li>C++17</li>
            <li>Satu binary</li>
            <li>Server + desktop</li>
            <li>WebSocket</li>
            <li>SQLite · PostgreSQL · MySQL</li>
            <li>WebView2</li>
          </ul>
          <span class="path">Sekat8/ · sekat8.exe</span>
        </div>

        <div class="flagship-panel">
          <p class="panel-label">CLI</p>
          <pre class="flagship-code"><code>sekat8 init        <span class="tok-c"># buat proyek</span>
sekat8 start       <span class="tok-c"># jalankan server</span>
sekat8 dev         <span class="tok-c"># live reload</span>
sekat8 window      <span class="tok-c"># jendela desktop</span>
sekat8 package     <span class="tok-c"># folder distribusi</span></code></pre>
          <ul class="flagship-list">
            <li><b>Server</b><span>HTTP, router, static file, WebSocket, HTTPS, CLI server</span></li>
            <li><b>Desktop</b><span>WebView2, bridge <code>window.sekat8</code>, dialog, tray, notifikasi</span></li>
            <li><b>Data</b><span>SQLite, PostgreSQL, dan MySQL lewat modul <code>db</code></span></li>
          </ul>
        </div>
      </div>
    </section>

    <section id="filosofi" class="section wrap">
      <p class="section-kicker">Filosofi</p>
      <h2>Kernel, bukan framework UI</h2>
      <p class="section-lead">
        Tiap runtime hanya menyediakan hal yang memang butuh satu implementasi terpusat.
        Selebihnya - markup, styling, perilaku - ditulis di app-layer milikmu.
      </p>
      <div class="cards three">
        <article class="card">
          <h3>Kernel secukupnya</h3>
          <p>Routing, state, HTTP, event bus, resource cache, dan satu dialog imperatif ala <code>Alert.alert()</code>. Tidak ada CSS bawaan, tidak ada komponen yang dipaksakan.</p>
        </article>
        <article class="card">
          <h3>Developer menulis semuanya</h3>
          <p>Markup, gaya, dan perilaku halaman ada di app-layer proyekmu. Kernel tidak menyetel tampilan dan tidak mengunci nama kelas apa pun ke markup-mu.</p>
        </article>
        <article class="card">
          <h3>Terpisah, bukan dibagi paksa</h3>
          <p>Tiap proyek punya siklus hidup, dependency, dan repo sendiri. Bagian portable disalin ke proyek tujuan - tidak pernah import lintas-repo.</p>
        </article>
      </div>
    </section>

    <section id="proyek" class="section wrap">
      <p class="section-kicker">Proyek</p>
      <h2>Backend dan runtime UI, satu filosofi</h2>
      <p class="section-lead">Masing-masing berdiri sendiri dan mengikuti pembagian <code>public/</code> (tampilan) vs <code>vendor/</code> (logika/data).</p>

      <div class="projects">
        <div class="project-group">
          <div class="group-head">
            <h3>Runtime Aplikasi · Unggulan</h3>
            <p>Satu binary untuk server dan desktop - inti keluarga Sekat.</p>
          </div>
          <div class="group-grid">
            <article class="project project-flagship">
              <div class="project-head">
                <img class="tech-icon tech-icon-lg" src="./assets/icons/sekat8.svg" alt="" aria-hidden="true" width="24" height="24">
                <h3>Sekat8</h3>
                <span class="tag">unggulan</span>
              </div>
              <p>Runtime aplikasi JavaScript mandiri: V8 + libuv, C++17, server HTTP/WebSocket dan jendela desktop WebView2 dalam satu binary. Termasuk router, static file, modul database, test runner, dan CLI.</p>
              <span class="path">Sekat8/</span>
            </article>
          </div>
        </div>

        <div class="project-group">
          <div class="group-head">
            <h3>Backend</h3>
            <p>API &amp; logika server - konvensi sama, runtime berbeda.</p>
          </div>
          <div class="group-grid">
            <article class="project">
              <div class="project-head">
                <img class="tech-icon tech-icon-lg" src="./assets/icons/php.svg" alt="" aria-hidden="true" width="24" height="24">
                <h3>Backend PHP</h3>
                <span class="tag">1.3.0</span>
              </div>
              <p>Backend API yang sudah berjalan. Rujukan pembagian <code>public/</code> vs <code>vendor/</code> yang ditiru proyek UI.</p>
              <span class="path">Backend/PHP/</span>
            </article>

            <article class="project">
              <div class="project-head">
                <img class="tech-icon tech-icon-lg" src="./assets/icons/nodedotjs.svg" alt="" aria-hidden="true" width="24" height="24">
                <h3>Backend Node.js</h3>
                <span class="tag">1.0.0</span>
              </div>
              <p>Padanan penuh Backend PHP: routing, Model-driven CRUD, auth+role, rate limit, CSRF, upload, relasi, audit log, proxy. Satu-satunya dependency: <code>mysql2</code>. Database terpisah dari PHP.</p>
              <span class="path">Backend/Node/</span>
            </article>
          </div>
        </div>

        <div class="project-group">
          <div class="group-head">
            <h3>Runtime UI</h3>
            <p>Empat target runtime dari filosofi kernel yang sama.</p>
          </div>
          <div class="group-grid group-grid-ui">
            <article class="project">
              <div class="project-head">
                <img class="tech-icon tech-icon-lg" src="./assets/icons/javascript.svg" alt="" aria-hidden="true" width="24" height="24">
                <h3>JavaScript</h3>
                <span class="tag">3.0.0</span>
              </div>
              <p>Sekat UI untuk web/PWA. Kernel JS vanilla tanpa CSS atau komponen bawaan; developer menulis markup &amp; style sendiri.</p>

            </article>

            <article class="project">
              <div class="project-head">
                <img class="tech-icon tech-icon-lg" src="./assets/icons/electron.svg" alt="" aria-hidden="true" width="24" height="24">
                <h3>Electron</h3>
              </div>
              <p>Aplikasi desktop. Salinan app web dijalankan lewat server statis lokal karena Chromium menolak ES module via <code>file://</code>.</p>

            </article>

            <article class="project">
              <div class="project-head">
                <img class="tech-icon tech-icon-lg" src="./assets/icons/nodedotjs.svg" alt="" aria-hidden="true" width="24" height="24">
                <h3>Node.js SSR</h3>
              </div>
              <p>SSR UI tanpa DOM. Kernel dan halaman <code>render(ctx)</code> dari proyek JavaScript dipakai langsung, disajikan lewat <code>node:http</code> polos. PWA </p>

            </article>

            <article class="project">
              <div class="project-head">
                <img class="tech-icon tech-icon-lg" src="./assets/icons/react.svg" alt="" aria-hidden="true" width="24" height="24">
                <h3>React Native</h3>
              </div>
              <p>Mobile native. Ditulis ulang sebagai komponen native; hanya bagian kernel yang murni JS tanpa DOM yang disalin.</p>

            </article>
          </div>
        </div>
      </div>
    </section>

    <section id="contoh" class="section wrap">
      <p class="section-kicker">Contoh</p>
      <h2>Mulai dari satu root dan satu rute</h2>
      <p class="section-lead">Tidak ada <code>node_modules</code> di produksi dan tidak ada toolchain. Cukup file statis yang disajikan server apa pun.</p>

      <div class="code-card">
        <div class="code-head">
          <span class="code-title">main.js</span>
          <button class="copy-btn" id="copy-btn" type="button" data-action="copy-code">Salin</button>
        </div>
        <pre><code id="code-sample"><span class="tok-key">import</span> { UISekat } <span class="tok-key">from</span> <span class="tok-str">'./src/index.js'</span>;

<span class="tok-key">const</span> app = <span class="tok-key">new</span> <span class="tok-fn">UISekat</span>({
  root: <span class="tok-str">'#app'</span>,
  routes: [
    { path: <span class="tok-str">'/'</span>, name: <span class="tok-str">'home'</span>, render: () =&gt; <span class="tok-str">'&lt;h1&gt;Halo, Sekat&lt;/h1&gt;'</span> },
    { path: <span class="tok-str">'/task/:id'</span>, render: ({ params }) =&gt; <span class="tok-str">\`&lt;h1&gt;Task \${params.id}&lt;/h1&gt;\`</span> }
  ]
})<span class="tok-fn">.init</span>();

app.<span class="tok-fn">on</span>(<span class="tok-str">'route:after'</span>, ({ name }) =&gt; console.<span class="tok-fn">log</span>(<span class="tok-str">'pindah ke'</span>, name));</code></pre>
      </div>
      <p class="code-note">
        Itu seluruh permukaan kernel. Halaman, komponen, dan CSS-nya kamu tulis sendiri -
        sama seperti menyusun <code>screens/</code> dan <code>components/</code> di React Native.
      </p>
    </section>

    <section id="status" class="section wrap">
      <p class="section-kicker">Status</p>
      <h2>Berdiri sendiri, terverifikasi sejauh mungkin</h2>
      <ul class="status-list">
        <li><span class="check" aria-hidden="true">✓</span><div><strong>Sekat8</strong> - runtime aplikasi unggulan; binary Windows dan Linux sudah dibangun, rilis Linux v0.2.2 tercatat di <code>Sekat8/README.md</code>.</div></li>
        <li><span class="check" aria-hidden="true">✓</span><div><strong>Backend PHP</strong> - berjalan, status 1.3.0.</div></li>
        <li><span class="check" aria-hidden="true">✓</span><div><strong>Backend Node.js</strong> - diuji end-to-end ke MySQL sungguhan: migrasi, seed, auth, CRUD posts + slug, halaman permalink (OpenGraph/JSON-LD), ekspor CSV, upload file, proxy ke API eksternal nyata, rate limit, plus 21 skenario otomatis.</div></li>
        <li><span class="check" aria-hidden="true">✓</span><div><strong>JavaScript</strong> - demo web lengkap, status 3.0.0.</div></li>
        <li><span class="check" aria-hidden="true">✓</span><div><strong>Node.js SSR</strong> - diuji end-to-end: <code>node server.js</code> + <code>curl</code> ke semua rute, termasuk fetch sungguhan saat render <code>/news</code>. PWA minimal (manifest, service worker) ikut diverifikasi.</div></li>
        <li><span class="check" aria-hidden="true">✓</span><div><strong>Electron</strong> - kode lolos <code>node --check</code> penuh; GUI belum dites langsung (tanpa display).</div></li>
        <li><span class="check" aria-hidden="true">✓</span><div><strong>React Native</strong> - logic router dan resource cache diuji terisolasi di Node; belum dites di emulator/device.</div></li>
      </ul>
    </section>
  `;
}
