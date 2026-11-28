import { defineModel } from '../Core/model.js';

/** Token verifikasi email dan reset password. Hanya hash yang disimpan. */
export const EmailToken = defineModel({
  table: 'email_tokens',
  exposed: false,
  fields: {
    user_id: { type: 'int', required: true, label: 'User' },
    token_hash: { type: 'string', max: 64, required: true, unique: true, label: 'Token' },
    purpose: { type: 'string', max: 20, required: true, label: 'Tujuan' },
    expires_at: { type: 'datetime', required: true, label: 'Kedaluwarsa' },
    used_at: { type: 'datetime', required: false, label: 'Dipakai' },
  },
});
