import { code, p, note, table } from './helpers.js';

export default {
  id: 'http-client',
  title: 'HTTP client',
  body: `
    ${p('<code>app.http</code> membungkus <code>fetch</code>: body JSON otomatis, query builder, timeout, bearer token, dan hook request/response/error.')}
    ${code(`
const { data } = await app.http.get('/users', { query: { page: 2, limit: 20 } });

await app.http.post('/users', { nama: 'Ana' });
await app.http.put('/users/1', { nama: 'Budi' });
await app.http.patch('/users/1', { aktif: true });
await app.http.delete('/users/1');

// Method bebas
await app.http.request('HEAD', '/users');
    `)}
    ${table(['Method', 'Signature'], [
      ['<code>get</code>', '<code>get(path, options?)</code>'],
      ['<code>post</code>', '<code>post(path, body, options?)</code>'],
      ['<code>put</code>', '<code>put(path, body, options?)</code>'],
      ['<code>patch</code>', '<code>patch(path, body, options?)</code>'],
      ['<code>delete</code>', '<code>delete(path, options?)</code>'],
      ['<code>request</code>', '<code>request(method, path, options?)</code>']
    ])}
    ${table(['Opsi', 'Keterangan'], [
      ['<code>query</code>', 'Objek query string; array diulang sebagai key yang sama.'],
      ['<code>headers</code>', 'Header tambahan untuk request tersebut.'],
      ['<code>timeout</code>', 'Timeout dalam milidetik; default 15 detik.'],
      ['<code>signal</code>', 'AbortSignal milik pemanggil.'],
      ['<code>token</code>', 'Override bearer token per request.']
    ])}
    ${code(`
import { HttpError } from './src/index.js';

try {
  await app.http.get('/users');
} catch (error) {
  if (error instanceof HttpError) {
    console.error(error.status, error.data, error.url);
  }
}
    `)}
    ${note('Atur default lewat <code>new UISekat({ http: { baseURL: "/api", token: "..." } })</code>. Hook tersedia: <code>app.http.onRequest()</code>, <code>onResponse()</code>, <code>onError()</code>.')}
  `
};
