import { escapeHTML, slugify, getPhotos } from './index.js';

/** Resource API didaftarkan di public/api.js, cache-nya ditangani src/resource.js. */
export default async function newsPage(app) {
  try {
    const photos = await getPhotos(app);

    return {
      title: 'News — Sekat UI',
      description: `Daftar ${photos.length} berita dari jsonplaceholder.typicode.com, contoh resource API dengan cache terpusat di Sekat UI.`,
      html: `
      <div class="container py-5">
        <h1 class="title">News</h1>
        <p class="subtitle has-text-grey is-size-6">
          Data dari <code>jsonplaceholder.typicode.com/photos</code> lewat <code>app.http.get()</code>,
          disimpan di <code>app.store</code> supaya tidak fetch ulang tiap pindah halaman.
          Klik salah satu untuk ke halaman detail.
        </p>
        <div class="columns is-multiline">
          ${photos.map((photo) => `
            <div class="column is-one-third">
              <a class="box" href="/news/${slugify(photo.title)}">
                <figure class="image is-128x128 mb-3">
                  <img src="${escapeHTML(photo.thumbnailUrl)}" alt="" loading="lazy" />
                </figure>
                <p class="has-text-weight-semibold">${escapeHTML(photo.title)}</p>
              </a>
            </div>`).join('')}
        </div>
      </div>`
    };
  } catch (error) {
    return {
      title: 'News — Sekat UI',
      noindex: true,
      html: `
      <div class="container py-5">
        <h1 class="title">News</h1>
        <div class="notification is-danger">Gagal memuat data: ${escapeHTML(error.message)}</div>
      </div>`
    };
  }
}
