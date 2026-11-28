/**
 * Basis Model. Padanan App\Core\Model (abstract class statis di PHP) —
 * di sini tiap Model adalah objek literal dengan bentuk yang sama, dibuat
 * lewat defineModel(), karena JS tidak punya "static property" semudah PHP
 * untuk kelas abstrak generik seperti ini.
 *
 * Definisi field:
 *   nama: { type: 'string'|'text'|'int'|'bigint'|'bool'|'datetime'|'decimal',
 *           required, max, default, unique, label, rules, unsigned }
 */
export function defineModel({
  table,
  fields = {},
  hidden = [],
  exposed = true,
  softDelete = false,
  relations = {},
}) {
  return {
    table() {
      return table;
    },
    softDeletes() {
      return softDelete;
    },
    exposed() {
      return exposed;
    },
    resource() {
      return table;
    },
    fields() {
      return fields;
    },
    relations() {
      return relations;
    },
    fieldNames() {
      return Object.keys(fields);
    },
    hiddenFields() {
      return hidden;
    },
    castValue(name, value) {
      return castValue(fields, name, value);
    },
    serialize(row) {
      return serialize(fields, hidden, row);
    },
  };
}

/**
 * Meniru cast PHP ((int)/(float)/(bool)/(string) $value), termasuk saat
 * $value null — PHP TIDAK mengembalikan null untuk kasus itu (mis. (string)
 * null === '', (int) null === 0), disalin apa adanya walau keliatan ganjil.
 */
function castValue(fields, name, value) {
  const type = fields[name]?.type ?? 'string';
  switch (type) {
    case 'int':
    case 'bigint':
      return value === null || value === '' ? 0 : parseInt(value, 10) || 0;
    case 'bool':
      return Boolean(Number(value) || (value === true ? 1 : 0));
    case 'decimal':
      return value === null || value === '' ? 0 : parseFloat(value) || 0;
    default:
      return value === null ? '' : String(value);
  }
}

function serialize(fields, hidden, row) {
  // Sengaja TIDAK menjaga null: PHP Model::serialize() juga memanggil
  // castValue() tanpa cek null (mis. field datetime kosong jadi '' bukan
  // null, int kosong jadi 0) — perilaku existing yang disalin apa adanya.
  const output = {};
  for (const [key, value] of Object.entries(row)) {
    if (hidden.includes(key)) continue;
    output[key] = Object.hasOwn(fields, key) ? castValue(fields, key, value) : value;
  }
  return output;
}
