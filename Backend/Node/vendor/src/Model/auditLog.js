import { defineModel } from '../Core/model.js';

/** Catatan aktivitas sensitif (login, register, logout). Tidak bisa ditulis lewat API; hanya dibaca admin. */
export const AuditLog = defineModel({
  table: 'audit_logs',
  exposed: false,
  fields: {
    action: { type: 'string', max: 50, required: true, label: 'Aksi' },
    user_id: { type: 'int', required: false, label: 'User' },
    ip: { type: 'string', max: 45, required: false, label: 'IP' },
    meta: { type: 'text', required: false, label: 'Keterangan' },
  },
});
