import { bindActions } from 'sekat/pages';

/**
 * Semua tombol di bawah BUKAN <a href>. Navigasinya dipanggil manual lewat
 * app.router.navigate() di dalam handler data-action — beda dari data-link
 * yang navigasinya otomatis ditangani Router tanpa kode sama sekali.
 */
export default function navigationPage() {
  return `
    <div class="container py-5">
      <h1 class="title">Navigasi via data-action</h1>
      <p class="subtitle has-text-grey is-size-6">
        Kapan pakai ini daripada <code>&lt;a href data-link&gt;</code> biasa: kalau ada
        logika yang harus jalan dulu sebelum (atau menentukan) pindah halaman.
      </p>

      <div class="box">
        <h2 class="title is-5">Pindah langsung</h2>
        <p class="has-text-grey is-size-7 mb-3">Fungsinya sama seperti data-link — bedanya dipanggil manual.</p>
        <div class="buttons">
          <button type="button" class="button" data-action="go-home">Ke Beranda</button>
          <button type="button" class="button" data-action="go-form">Ke Form</button>
          <button type="button" class="button" data-action="go-news">Ke News</button>
        </div>
      </div>

      <div class="box mt-4">
        <h2 class="title is-5">Ada logika dulu, baru pindah</h2>
        <p class="has-text-grey is-size-7 mb-3">
          Tombol ini tanya konfirmasi (<code>app.dialog.confirm()</code>) — cuma pindah kalau
          dijawab "Lanjutkan". Ini yang tidak bisa dilakukan <code>data-link</code> polos.
        </p>
        <button type="button" class="button is-warning" data-action="go-task-confirm">Konfirmasi dulu, baru ke Task</button>
      </div>
    </div>`;
}

/**
 * Wiring tombol halaman ini — dipasang sekali dari main.js, cuma jalan saat
 * rute "navigation" yang lagi tampil.
 */
export function setupNavigation(app) {
  app.on('page:init', ({ name, element }) => {
    if (name !== 'navigation') return;
    bindActions(element, {
      'go-home': () => app.router.navigate('/'),
      'go-form': () => app.router.navigate('/form'),
      'go-news': () => app.router.navigate('/news'),
      'go-task-confirm': async () => {
        const ok = await app.dialog.confirm('Lanjutkan ke halaman Task?');
        if (ok) {
          app.router.navigate('/task/1', { state: { dari: 'tombol konfirmasi navigasi' } });
        }
      }
    });
  });
}
