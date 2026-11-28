import { code, p, note, table } from './helpers.js';

export default {
  id: 'state-event',
  title: 'State & event',
  body: `
    ${p('Store menyimpan state bersarang dengan path titik. Setiap perubahan memancarkan event <code>change</code>; event aplikasi lain lewat <code>app.on()</code>.')}
    ${code(`
const app = new UISekat({ state: { user: { nama: 'Ana' } } }).init();

app.store.get('user.nama');           // 'Ana'
app.store.set('user.nama', 'Budi');   // memicu change
app.store.update('counter', (n = 0) => n + 1);
app.store.delete('user.nama');
app.store.has('user.nama');           // false

app.store.subscribe(({ path, value, previous }) => {
  console.log(path, previous, '->', value);
});

app.on('route:after', ({ name }) => console.log('halaman', name));
app.once('app:init', () => console.log('siap'));
    `)}
    ${table(['API', 'Keterangan'], [
      ['<code>get(path, fallback)</code>', 'Baca nilai; <code>fallback</code> dipakai kalau path tidak ada.'],
      ['<code>set(path, value)</code>', 'Tulis nilai dan pancarkan <code>change</code>.'],
      ['<code>update(path, fn)</code>', 'Tulis hasil fungsi dari nilai sebelumnya.'],
      ['<code>delete(path)</code>', 'Hapus nilai di path tersebut.'],
      ['<code>patch(obj)</code>', 'Merge dangkal objek ke root state.'],
      ['<code>replace(obj)</code>', 'Ganti seluruh state.'],
      ['<code>subscribe(fn)</code>', 'Alias <code>on("change", fn)</code>.']
    ])}
    ${note('Persistensi opsional: <code>new UISekat({ stateOptions: { persistent: true, storageKey: "app:state" } })</code>.')}
  `
};
