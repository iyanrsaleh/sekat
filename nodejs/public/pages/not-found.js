export default function notFound({ path }) {
  return {
    title: '404 — Halaman tidak ditemukan',
    description: `Rute ${path} tidak ditemukan.`,
    noindex: true,
    html: `
    <div class="container py-5">
      <h1 class="title">404</h1>
      <div class="box">
        <p class="has-text-grey">Rute <code>${path}</code> tidak ditemukan.</p>
        <a class="button is-primary" href="/">Ke beranda</a>
      </div>
    </div>`
  };
}
