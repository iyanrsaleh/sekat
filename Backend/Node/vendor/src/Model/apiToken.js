import { defineModel } from '../Core/model.js';

/** Token API berdiri sendiri (klien), nama + masa berlaku. Rahasia NX_, disimpan sebagai hash. */
export const ApiToken = defineModel({
  table: 'api_tokens',
  exposed: false,
  fields: {
    name: { type: 'string', max: 60, required: true, unique: true, label: 'Nama' },
    token_hash: { type: 'string', max: 64, required: true, unique: true, label: 'Token' },
    expires_at: { type: 'datetime', required: false, label: 'Kedaluwarsa' },
  },
});
