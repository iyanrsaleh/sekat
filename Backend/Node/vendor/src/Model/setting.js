import { defineModel } from '../Core/model.js';

/** Pengaturan dasar aplikasi (key/value), bukan rahasia. */
export const Setting = defineModel({
  table: 'settings',
  exposed: false,
  fields: {
    key: { type: 'string', max: 60, required: true, unique: true, label: 'Kunci' },
    value: { type: 'text', required: false, label: 'Nilai' },
  },
});
