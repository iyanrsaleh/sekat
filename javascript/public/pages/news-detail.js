import { escapeHTML, slugify, getPhotos } from 'sekat/pages';

export default async function newsDetailPage(app, slug) {
  try {
    const photos = await getPhotos(app);
    const photo = photos.find((item) => slugify(item.title) === slug);

    if (!photo) {
      return `
        <div class="container py-5">
          <a class="button is-light mb-4" href="#/news" data-link>← Kembali ke News</a>
          <div class="notification is-warning">Berita tidak ditemukan.</div>
        </div>`;
    }

    return `
      <div class="container py-5">
        <a class="button is-light mb-4" href="#/news" data-link>← Kembali ke News</a>
        <div class="box">
          <figure class="image is-256x256 mb-4">
            <img src="${escapeHTML(photo.url)}" alt="" />
          </figure>
          <h1 class="title is-4">${escapeHTML(photo.title)}</h1>
          <p class="has-text-grey">Album #${photo.albumId} · Foto #${photo.id}</p>
        </div>
      </div>`;
  } catch (error) {
    return `
      <div class="container py-5">
        <a class="button is-light mb-4" href="#/news" data-link>← Kembali ke News</a>
        <div class="notification is-danger">Gagal memuat detail: ${escapeHTML(error.message)}</div>
      </div>`;
  }
}
