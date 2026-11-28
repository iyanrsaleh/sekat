import { createResource } from '../src/index.js';

/**
 * Satu-satunya tempat pendaftaran resource API untuk demo ini.
 *
 * Mekanisme cache, dedupe request, invalidate, dan refresh ada di kernel
 * (`src/resource.js`). File ini hanya mendeklarasikan endpoint spesifik demo;
 * halaman tidak mengimpor file ini langsung, tapi lewat barrel
 * `public/pages/index.js`.
 *
 * Tambah resource baru = tambah satu baris di sini.
 */
export const getPhotos = createResource('news.photos', (app) =>
  app.http
    .get('https://jsonplaceholder.typicode.com/photos', { query: { _limit: 15 } })
    .then((res) => res.data)
);
