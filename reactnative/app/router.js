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
 * Peran sama seperti src/router.js di sekatjs (cocokkan path ke route, simpan
 * riwayat navigasi, emit event lifecycle) — tapi TANPA location/history
 * browser, karena itu tidak ada di RN. Riwayat navigasi cuma stack di memori.
 * Rute di sini punya `component` (komponen RN), bukan `render` (string HTML).
 */
export class Router {
  constructor({ routes = [], events = null, initialPath = '/' } = {}) {
    this.routes = routes.map((route) => ({ ...route, ...compilePath(route.path) }));
    this.events = events;
    this.stack = [{ path: initialPath, state: null }];
    this.listeners = new Set();
  }

  get path() { return this.stack[this.stack.length - 1].path; }
  get state() { return this.stack[this.stack.length - 1].state; }

  match(path = this.path) {
    const pathname = path.split('?')[0] || '/';
    for (const route of this.routes) {
      const m = pathname.match(route.regex);
      if (m) return { route, params: Object.fromEntries(route.keys.map((key, i) => [key, decodeURIComponent(m[i + 1])])) };
    }
    return null;
  }

  navigate(path, { replace = false, state = null } = {}) {
    const target = path.startsWith('/') ? path : `/${path}`;
    const entry = { path: target, state };
    if (replace) this.stack[this.stack.length - 1] = entry;
    else this.stack.push(entry);
    this.events?.emit('route:after', { path: target, state });
    this.#notify();
  }

  /** Mundur satu langkah di stack. Kembalikan false kalau sudah di halaman awal. */
  back() {
    if (this.stack.length <= 1) return false;
    this.stack.pop();
    this.events?.emit('route:after', { path: this.path, state: this.state });
    this.#notify();
    return true;
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  #notify() {
    for (const fn of this.listeners) fn();
  }
}
