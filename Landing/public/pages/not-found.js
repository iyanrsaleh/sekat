export default function notFound() {
  return `
    <section class="section wrap page-section">
      <p class="eyebrow">404</p>
      <h1>Halaman tidak ditemukan.</h1>
      <p class="section-lead">Rute yang diminta tidak ada di dokumentasi Landing ini.</p>
      <div class="cta">
        <a class="btn btn-primary" href="#/" data-link>Kembali ke beranda</a>
        <a class="btn btn-ghost" href="#/docs" data-link>Buka dokumentasi</a>
      </div>
    </section>
  `;
}
