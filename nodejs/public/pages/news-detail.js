import { escapeHTML, slugify, getPhotos } from './index.js';

export default async function newsDetailPage(app, slug) {
  try {
    const photos = await getPhotos(app);
    const photo = photos.find((item) => slugify(item.title) === slug);

    if (!photo) {
      return {
        title: 'Berita tidak ditemukan — Sekat UI',
        noindex: true,
        html: `
        <div class="container py-5">
          <a class="button is-light mb-4" href="/news">← Kembali ke News</a>
          <div class="notification is-warning">Berita tidak ditemukan.</div>
        </div>`
      };
    }

    return {
      // Judul & deskripsi UNIK per halaman — ini yang paling berharga untuk SEO
      // di rute dinamis: tanpa ini, semua /news/:slug akan punya <title> sama.
      title: `${photo.title} — News — Sekat UI`,
      description: `Detail foto/berita "${photo.title}" — Album #${photo.albumId}, Foto #${photo.id}. Contoh halaman detail dari resource API Sekat UI.`,
      html: `
      <div class="container py-5">
        <a class="button is-light mb-4" href="/news">← Kembali ke News</a>
        <div class="box">
          <figure class="image is-256x256 mb-4">
            <img src="${escapeHTML(photo.url)}" alt="" />
          </figure>
          <h1 class="title is-4">${escapeHTML(photo.title)}</h1>
          <p class="has-text-grey">Album #${photo.albumId} · Foto #${photo.id}</p>
        </div>
      </div>`
    };
  } catch (error) {
    return {
      title: 'News — Sekat UI',
      noindex: true,
      html: `
      <div class="container py-5">
        <a class="button is-light mb-4" href="/news">← Kembali ke News</a>
        <div class="notification is-danger">Gagal memuat detail: ${escapeHTML(error.message)}</div>
      </div>`
    };
  }
}
