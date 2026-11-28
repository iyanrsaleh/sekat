/**
 * Validator terpusat. Padanan App\Core\Validator.
 * Aturan: required, nullable, min:N, max:N, email, numeric, integer,
 * between:min,max, regex:/pola/, enum:a,b,c, date, confirmed
 */
export function checkRules(value, rules, context = {}) {
  for (const rule of normalize(rules)) {
    const [name, param = null] = splitRule(rule);
    const message = run(name, param, value, context);
    if (message !== null) return message;
  }
  return null;
}

function splitRule(rule) {
  const index = rule.indexOf(':');
  return index === -1 ? [rule, null] : [rule.slice(0, index), rule.slice(index + 1)];
}

function normalize(rules) {
  if (Array.isArray(rules)) return rules;
  return rules.replace(/,/g, '|').split('|').map((r) => r.trim()).filter(Boolean);
}

function run(name, param, value, context) {
  if (value === null || value === '') {
    return name === 'required' ? 'wajib diisi' : null;
  }

  const length = typeof value === 'string' ? [...value].length : 0;

  switch (name) {
    case 'nullable':
      return null;
    case 'min':
      return length < Number(param) ? `minimal ${param} karakter` : null;
    case 'max':
      return length > Number(param) ? `maksimal ${param} karakter` : null;
    case 'email':
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value)) ? null : 'format email tidak valid';
    case 'numeric':
      return Number.isNaN(Number(value)) ? 'harus berupa angka' : null;
    case 'integer':
      return /^-?\d+$/.test(String(value)) ? null : 'harus berupa bilangan bulat';
    case 'between':
      return between(value, param);
    case 'regex':
      return param !== null && !new RegExp(param.replace(/^\/|\/$/g, '')).test(String(value)) ? 'tidak sesuai pola' : null;
    case 'enum':
      return enumCheck(value, param);
    case 'date':
      return Number.isNaN(Date.parse(String(value))) ? 'format tanggal tidak valid' : null;
    case 'confirmed':
      return confirmed(value, context);
    case 'required':
      return null;
    default:
      return null;
  }
}

function between(value, param) {
  if (param === null || Number.isNaN(Number(value))) return null;
  const [min, max] = param.split(',');
  if (min !== undefined && max !== undefined && (Number(value) < Number(min) || Number(value) > Number(max))) {
    return `antara ${min} dan ${max}`;
  }
  return null;
}

function enumCheck(value, param) {
  if (param === null) return null;
  const allowed = param.split(',').map((v) => v.trim());
  return allowed.includes(String(value)) ? null : 'nilai tidak diizinkan';
}

function confirmed(value, context) {
  const found = Object.values(context).includes(value);
  return found ? null : 'konfirmasi tidak cocok';
}
