/**
 * URL dasar tujuan tiap alias. File ini TIDAK boleh diekspos ke publik.
 * Padanan vendor/config/upstreams.php. 'self' contoh menunjuk ke server ini
 * sendiri — ganti port sesuai PORT env saat deploy nyata.
 */
export const upstreams = {
  feed: 'https://mesin-lain.example',
  self: `http://127.0.0.1:${process.env.PORT ?? 8000}/api/ping`,
  jsonplaceholder: 'https://jsonplaceholder.typicode.com',
};
