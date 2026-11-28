import { defineModel } from '../Core/model.js';

/** Hak akses token API ke resource (kind + name), menyerupai grant middleware. */
export const ApiGrant = defineModel({
  table: 'api_grants',
  exposed: false,
  fields: {
    token_name: { type: 'string', max: 60, required: true, label: 'Token' },
    kind: { type: 'string', max: 20, required: true, label: 'Jenis' },
    name: { type: 'string', max: 60, required: true, label: 'Resource' },
  },
});
