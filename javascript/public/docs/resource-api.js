import { code, p, note, table } from './helpers.js';

export default {
  id: 'resource-api',
  title: 'Resource API & cache',
  body: `
    ${p('Cache adalah utilitas kernel di <code>src/resource.js</code>. Resource API spesifik aplikasi cukup didaftarkan sekali di <code>public/api.js</code>, lalu halaman mengambilnya lewat barrel <code>public/pages/index.js</code>.')}
    ${code(`
// public/api.js
import { createResource } from 'sekat'; // import map di index.html -> src/index.js

export const getPhotos = createResource('news.photos', (app) =>
  app.http.get('https://jsonplaceholder.typicode.com/photos', {
    query: { _limit: 15 }
  }).then((res) => res.data)
);
    `)}
    ${code(`
// public/pages/index.js — barrel ini sendiri yang dipetakan sebagai "sekat/pages"
export { escapeHTML, slugify, bindActions } from 'sekat';
export { getPhotos } from '../api.js';
    `)}
    ${code(`
// public/pages/news.js
import { escapeHTML, slugify, getPhotos } from 'sekat/pages';

const photos = await getPhotos(app);
    `)}
    ${note('<code>sekat</code> dan <code>sekat/pages</code> datang dari <code>&lt;script type="importmap"&gt;</code> di index.html — bukan paket npm, murni fitur browser. Lihat README.md.')}
    ${table(['API resource', 'Keterangan'], [
      ['<code>getPhotos(app)</code>', 'Ambil data: dari cache kalau ada, fetch sekali kalau belum.'],
      ['<code>getPhotos.has(app)</code>', 'Cek apakah data sudah ada di cache.'],
      ['<code>getPhotos.peek(app)</code>', 'Baca cache tanpa memicu fetch.'],
      ['<code>getPhotos.set(app, data)</code>', 'Isi cache secara manual.'],
      ['<code>getPhotos.invalidate(app)</code>', 'Buang cache; fetch berikutnya mengambil ulang.'],
      ['<code>getPhotos.refresh(app)</code>', 'Paksa fetch ulang sekarang dan perbarui cache.'],
      ['<code>getPhotos.key</code>', 'Key cache yang dipakai, mis. <code>news.photos</code>.']
    ])}
    ${note('Request yang berjalan bersamaan otomatis di-dedupe: dua halaman yang meminta resource sama hanya menghasilkan satu fetch.')}
    ${code(`
// Cache kedaluwarsa otomatis setelah 60 detik
const getProfile = createResource('user.profile', fetchProfile, { ttl: 60000 });
    `)}
    ${p('Resource dirancang untuk data bacaan (GET). Untuk POST/PUT/PATCH/DELETE, panggil HTTP langsung lalu invalidasi resource terkait.')}
    ${code(`
// public/api.js
export async function createPhoto(app, payload) {
  const { data } = await app.http.post('/photos', payload);
  getPhotos.invalidate(app);
  return data;
}

export async function deletePhoto(app, id) {
  await app.http.delete('/photos/' + id);
  getPhotos.invalidate(app);
}
    `)}
  `
};
