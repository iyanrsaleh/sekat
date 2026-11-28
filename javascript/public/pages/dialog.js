import { bindActions } from 'sekat/pages';

/**
 * Semua wiring tombol di halaman ini ada di setupDialog() di bawah — satu
 * file, konsisten dengan pola form.js. Alert/Confirm/Prompt pakai app.dialog
 * (kernel). Modal pakai <dialog> native biasa yang ditulis langsung di sini —
 * bukan elemen terpisah di index.html, supaya jelas "siapa yang punya apa".
 */
export default function dialogPage() {
  return `
    <div class="container py-5">
      <h1 class="title">Dialog</h1>
      <p class="subtitle has-text-grey is-size-6">
        <code>app.dialog.alert/confirm/prompt</code> — satu panggilan, dirender native
        oleh browser lewat <code>&lt;dialog&gt;</code> (lihat <code>src/dialog.js</code>).
        Modal di bawah beda: itu <code>&lt;dialog&gt;</code> yang kamu tulis sendiri.
      </p>

      <div class="box">
        <h2 class="title is-5">app.dialog (kernel)</h2>
        <div class="buttons">
          <button type="button" class="button is-primary" data-action="alert">Alert</button>
          <button type="button" class="button" data-action="confirm">Confirm</button>
          <button type="button" class="button" data-action="prompt">Prompt</button>
        </div>
      </div>

      <div class="box mt-4">
        <h2 class="title is-5">Modal (markup milikmu sendiri)</h2>
        <p class="has-text-grey is-size-7 mb-3">
          Bukan dari Sekat JS — ini cuma elemen <code>&lt;dialog&gt;</code> biasa di halaman
          ini, dibuka lewat <code>showModal()</code> native.
        </p>
        <button type="button" class="button" data-action="modal">Buka modal</button>
      </div>

      <dialog id="dialog-page-modal">
        <h2 class="title is-5">Modal nativ</h2>
        <p class="has-text-grey">Markup ini milik halaman ini sendiri — lihat <code>public/pages/dialog.js</code>.</p>
        <form method="dialog">
          <button type="button" class="button" data-value="tutup">Tutup</button>
        </form>
      </dialog>
    </div>`;
}

/**
 * Wiring tombol halaman ini — dipasang sekali dari main.js, cuma jalan saat
 * rute "dialog" yang lagi tampil (dicek dari `name` di event `page:init`).
 */
export function setupDialog(app) {
  app.on('page:init', ({ name, element }) => {
    if (name !== 'dialog') return;
    const modal = element.querySelector('#dialog-page-modal');

    bindActions(element, {
      alert: async () => {
        await app.dialog.alert('Halo dari app.dialog.alert().', 'Sapaan');
      },
      confirm: async () => {
        const ok = await app.dialog.confirm('Lanjutkan aksi demo ini?');
        await app.dialog.alert(ok ? 'Dipilih: Lanjutkan' : 'Dibatalkan', 'Hasil');
      },
      prompt: async () => {
        const name = await app.dialog.prompt('Siapa nama Anda?', { placeholder: 'Nama' });
        if (name) await app.dialog.alert(`Halo, ${name}!`, 'Hasil');
      },
      modal: () => modal?.showModal()
    });

    modal?.querySelector('button[data-value]')?.addEventListener('click', () => modal.close());
  });
}
