import { defineModel } from '../Core/model.js';

/** Tabel users tidak diekspos sebagai /api/users — akses lewat AuthController/seed saja. */
export const User = defineModel({
  table: 'users',
  exposed: false,
  hidden: ['password'],
  fields: {
    name: { type: 'string', max: 120, required: true, label: 'Nama' },
    email: { type: 'string', max: 190, required: true, unique: true, label: 'Email' },
    password: { type: 'string', max: 255, required: true, label: 'Password' },
    role: { type: 'string', max: 20, required: true, default: 'user', label: 'Role' },
    email_verified_at: { type: 'datetime', required: false, label: 'Email terverifikasi' },
    avatar: { type: 'string', max: 255, required: false, label: 'Foto profil' },
    provider: { type: 'string', max: 20, required: true, default: 'local', label: 'Cara masuk' },
  },
});
