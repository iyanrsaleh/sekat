/**
 * Versi RN dari src/utils.js di sekatjs — cuma deepMerge yang disalin.
 * resolveElement/escapeHTML/nextFrame sengaja TIDAK ikut: tidak ada DOM di RN
 * (resolveElement, escapeHTML tidak relevan — tidak ada HTML untuk di-escape),
 * dan nextFrame (requestAnimationFrame) tidak dibutuhkan store/resource.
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
