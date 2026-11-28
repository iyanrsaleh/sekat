/**
 * Versi Node dari src/utils.js di sekatjs — cuma deepMerge + escapeHTML yang
 * disalin (keduanya murni JS, dipakai public/pages/*.js untuk escape HTML).
 * resolveElement/nextFrame sengaja TIDAK ikut: keduanya DOM-only
 * (document/Element, requestAnimationFrame) dan tidak dipakai SSR.
 */
export function deepMerge(target = {}, source = {}) {
  const result = { ...target };
  for (const [key, value] of Object.entries(source)) {
    result[key] = value && typeof value === 'object' && !Array.isArray(value)
      ? deepMerge(result[key] && typeof result[key] === 'object' ? result[key] : {}, value)
      : value;
  }
  return result;
}

export function escapeHTML(value = '') {
  return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}
