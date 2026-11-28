import { defineModel } from '../Core/model.js';

/** Token Bearer. Yang disimpan hanya hash SHA-256, bukan token aslinya. */
export const AuthToken = defineModel({
  table: 'auth_tokens',
  exposed: false,
  fields: {
    user_id: { type: 'int', required: true, label: 'User' },
    token_hash: { type: 'string', max: 64, required: true, unique: true, label: 'Token' },
    expires_at: { type: 'datetime', required: true, label: 'Kedaluwarsa' },
    type: { type: 'string', max: 10, required: true, default: 'access', label: 'Tipe' },
  },
});
