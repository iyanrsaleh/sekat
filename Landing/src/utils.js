export function deepMerge(target = {}, source = {}) {
  const result = { ...target };
  for (const [key, value] of Object.entries(source)) {
    result[key] = value && typeof value === 'object' && !Array.isArray(value)
      ? deepMerge(result[key] && typeof result[key] === 'object' ? result[key] : {}, value)
      : value;
  }
  return result;
}

export function resolveElement(root, scope = document) {
  if (typeof root === 'string') return scope.querySelector(root);
  return root instanceof (scope.defaultView?.Element ?? Element) ? root : null;
}

export function escapeHTML(value = '') {
  return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

export function nextFrame(callback) {
  const raf = globalThis.requestAnimationFrame;
  if (typeof raf === 'function') return raf(callback);
  return setTimeout(callback, 0);
}
