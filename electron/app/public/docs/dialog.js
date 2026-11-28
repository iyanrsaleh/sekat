import { code, p, table } from './helpers.js';

export default {
  id: 'dialog',
  title: 'Dialog',
  body: `
    ${p('<code>app.dialog</code> adalah satu-satunya API UI imperatif bawaan. Ia memakai elemen native <code>&lt;dialog&gt;</code> dan tidak memaksakan kelas CSS apa pun.')}
    ${code(`
await app.dialog.alert('Data tersimpan.');

const lanjut = await app.dialog.confirm('Hapus item ini?');
if (lanjut) await hapusItem();

const nama = await app.dialog.prompt('Nama lengkap?', {
  title: 'Profil',
  placeholder: 'Nama lengkap',
  value: 'Ana'
});
if (nama !== null) simpanNama(nama);
    `)}
    ${table(['Method', 'Nilai kembali'], [
      ['<code>alert(message, title?)</code>', '<code>undefined</code> setelah ditutup.'],
      ['<code>confirm(message, title?)</code>', '<code>true</code> jika pengguna memilih lanjut, selain itu <code>false</code>.'],
      ['<code>prompt(message, options?)</code>', 'String input, atau <code>null</code> jika dibatalkan.']
    ])}
  `
};
