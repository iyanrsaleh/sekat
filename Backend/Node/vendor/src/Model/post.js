import { defineModel } from '../Core/model.js';

/**
 * Cukup definisikan tabel dan field di sini. Tabel, repository, route CRUD,
 * dan validasi dibuat otomatis oleh mesin (sama seperti PHP Post.php).
 */
export const Post = defineModel({
  table: 'posts',
  softDelete: true,
  fields: {
    title: { type: 'string', max: 200, required: true, label: 'Judul', rules: ['min:5'] },
    slug: { type: 'string', max: 200, required: false, unique: true, label: 'Tautan' },
    body: { type: 'text', required: true, label: 'Isi' },
    status: { type: 'string', max: 20, required: false, default: 'published', label: 'Status', rules: ['enum:draft,published'] },
    published_at: { type: 'datetime', required: false, label: 'Tanggal tayang' },
    user_id: { type: 'int', unsigned: true, required: false, label: 'Penulis' },
  },
  relations: {
    user: { type: 'belongsTo', model: 'User', foreignKey: 'user_id' },
  },
});
