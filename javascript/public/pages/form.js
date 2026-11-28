/** Submit halaman ini ditangani oleh setupForm() di bawah — satu file, bukan dicari
 *  lewat selector ID dari file lain. */
export default function formPage() {
  return `
    <div class="container py-5">
      <h1 class="title">Form</h1>
      <form class="box" id="demo-form">
        <div class="field">
          <label class="label" for="f-name">Nama</label>
          <div class="control">
            <input class="input" id="f-name" name="nama" required minlength="3" placeholder="Nama lengkap" />
          </div>
        </div>
        <div class="field">
          <label class="label" for="f-email">Email</label>
          <div class="control">
            <input class="input" id="f-email" name="email" type="email" required placeholder="nama@contoh.com" />
          </div>
        </div>
        <div class="field">
          <label class="label">Prioritas</label>
          <div class="control" role="radiogroup" aria-label="Prioritas">
            <label class="radio"><input type="radio" name="prioritas" value="rendah" /> Rendah</label>
            <label class="radio"><input type="radio" name="prioritas" value="sedang" checked /> Sedang</label>
            <label class="radio"><input type="radio" name="prioritas" value="tinggi" /> Tinggi</label>
          </div>
        </div>
        <div class="field">
          <label class="label" for="f-kategori">Kategori</label>
          <div class="control">
            <div class="select">
              <select id="f-kategori" name="kategori">
                <option value="umum">Umum</option>
                <option value="teknis">Teknis</option>
                <option value="desain">Desain</option>
              </select>
            </div>
          </div>
        </div>
        <div class="field">
          <div class="control">
            <label class="checkbox">
              <input type="checkbox" name="setuju" required />
              Saya setuju dengan ketentuan.
            </label>
          </div>
        </div>
        <div class="field is-grouped">
          <div class="control">
            <button type="submit" class="button is-primary">Kirim</button>
          </div>
          <div class="control">
            <button type="reset" class="button is-light">Reset</button>
          </div>
        </div>
      </form>
    </div>`;
}

/**
 * Wiring submit form halaman ini — dipasang sekali dari main.js, cuma jalan
 * saat rute "form" yang lagi tampil (dicek dari `name` di event `page:init`).
 */
export function setupForm(app) {
  app.on('page:init', ({ name, element }) => {
    if (name !== 'form') return;
    const form = element.querySelector('#demo-form');
    form?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const values = Object.fromEntries(new FormData(form));
      await app.dialog.alert(JSON.stringify(values, null, 2), 'Data form');
      // Navigasi terprogram — bukan user klik <a data-link>, tapi kode yang
      // mutuskan sendiri tujuannya setelah submit berhasil.
      app.router.navigate('/');
    });
  });
}
