import { createResource } from '../src/resource.js';

/**
 * Satu-satunya tempat pendaftaran resource API — disalin apa adanya dari
 * pola public/api.js di sekatjs. Mekanisme cache (createResource) sama.
 */
export const getPhotos = createResource('news.photos', (app) =>
  app.http
    .get('https://jsonplaceholder.typicode.com/photos', { query: { _limit: 15 } })
    .then((res) => res.data)
);
