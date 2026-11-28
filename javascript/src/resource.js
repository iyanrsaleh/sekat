/**
 * Utilitas kernel untuk resource API: bungkus satu fetcher dengan cache di
 * app.store (lihat store.js), dedupe request yang berjalan bersamaan, dan
 * kontrol invalidasi/refresh. Tidak tahu apa pun soal API spesifik — resource
 * konkret didaftarkan di layer aplikasi (public/api.js).
 *
 * const getPhotos = createResource('news.photos', (app) =>
 *   app.http.get('/photos').then((res) => res.data)
 * );
 *
 * await getPhotos(app);          // fetch sekali, lalu dibaca dari cache
 * getPhotos.peek(app);           // baca cache tanpa fetch
 * getPhotos.has(app);            // cek cache
 * getPhotos.invalidate(app);     // buang cache
 * await getPhotos.refresh(app);  // paksa fetch ulang
 *
 * Opsi `ttl` (ms) membuat cache kedaluwarsa otomatis; default 0 = cache tetap
 * sampai di-invalidate. Satu key = satu bentuk data, jadi parameter yang
 * menghasilkan data berbeda harus memakai key berbeda.
 */
export function createResource(key, fetcher, { ttl = 0 } = {}) {
  if (!key) throw new TypeError('createResource(key, fetcher) membutuhkan key');
  if (typeof fetcher !== 'function') throw new TypeError('createResource(key, fetcher) membutuhkan fungsi fetcher');

  const pending = new WeakMap();
  const stamps = new WeakMap();

  const isFresh = (app) => {
    if (!app?.store?.has?.(key)) return false;
    if (!ttl) return true;
    return Date.now() - (stamps.get(app) ?? 0) < ttl;
  };

  const commit = (app, data) => {
    app.store.set(key, data);
    stamps.set(app, Date.now());
    return data;
  };

  const load = (app, args, force) => {
    if (!force && isFresh(app)) return Promise.resolve(app.store.get(key));
    if (pending.has(app)) return pending.get(app);

    const task = Promise.resolve()
      .then(() => fetcher(app, ...args))
      .then((data) => commit(app, data))
      .finally(() => pending.delete(app));

    pending.set(app, task);
    return task;
  };

  /** Panggil resource seperti fungsi: `await getPhotos(app)`. */
  function resource(app, ...args) {
    return load(app, args, false);
  }

  resource.key = key;
  resource.has = (app) => Boolean(app?.store?.has?.(key));
  resource.peek = (app) => app?.store?.get(key);
  resource.set = (app, data) => commit(app, data);

  resource.invalidate = (app) => {
    stamps.delete(app);
    pending.delete(app);
    return app?.store?.delete?.(key) ?? false;
  };

  resource.refresh = (app, ...args) => {
    resource.invalidate(app);
    return load(app, args, true);
  };

  return resource;
}
