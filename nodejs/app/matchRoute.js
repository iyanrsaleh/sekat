function compilePath(path) {
  const keys = [];
  const pattern = path.split('/').map((part) => {
    if (part.startsWith(':')) { keys.push(part.slice(1)); return '([^/]+)'; }
    if (part === '*') { keys.push('wildcard'); return '(.*)'; }
    return part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }).join('/');
  return { regex: new RegExp(`^${pattern}/?$`), keys };
}

/**
 * Bagian cocokkan-path dari src/router.js di sekatjs (compilePath + match) —
 * DOM-free, jadi disalin konsepnya. Bagian navigate/mount/history TIDAK ikut
 * karena itu untuk klik/popstate browser, tidak relevan di server: request
 * HTTP masuk, dicocokkan sekali, selesai — tidak ada "navigasi" di server.
 */
export function createMatcher(routes) {
  const compiled = routes.map((route) => ({ ...route, ...compilePath(route.path) }));
  return function match(pathname) {
    const path = pathname.split('?')[0] || '/';
    for (const route of compiled) {
      const m = path.match(route.regex);
      if (m) return { route, params: Object.fromEntries(route.keys.map((key, i) => [key, decodeURIComponent(m[i + 1])])) };
    }
    return null;
  };
}
