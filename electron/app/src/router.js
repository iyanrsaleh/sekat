import { nextFrame } from './utils.js';

function compilePath(path) {
  const keys = [];
  const pattern = path.split('/').map((part) => {
    if (part.startsWith(':')) { keys.push(part.slice(1)); return '([^/]+)'; }
    if (part === '*') { keys.push('wildcard'); return '(.*)'; }
    return part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }).join('/');
  return { regex: new RegExp(`^${pattern}/?$`), keys };
}

export class Router {
  constructor({ routes = [], mode = 'hash', root = null, events = null, focusOnNavigate = true, base = '' } = {}) {
    this.routes = [];
    this.mode = mode;
    this.root = root;
    this.events = events;
    this.focusOnNavigate = focusOnNavigate;
    // Prefix path kalau aplikasi disajikan dari subfolder (mis. "/sekatjs"), bukan root domain.
    // Cuma relevan untuk mode "history" — mode "hash" tidak perlu ini sama sekali.
    this.base = base.replace(/\/+$/, '');
    this.started = false;
    this.current = null;
    this.handlePopState = () => this.resolve();
    this.handleLink = (event) => {
      const link = event.target.closest('[data-link]');
      if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const href = link.getAttribute('href') ?? '';
      if (href.startsWith('#')) {
        event.preventDefault();
        this.navigate(href.slice(1) || '/');
        return;
      }
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin) return;
      event.preventDefault();
      this.navigate(this.mode === 'hash' ? `${url.pathname}${url.search}${url.hash}` : `${this.#stripBase(url.pathname)}${url.search}`);
    };
    routes.forEach((route) => this.add(route));
  }

  /** Buang prefix base dari pathname asli browser, cuma dipakai mode "history". */
  #stripBase(pathname) {
    if (this.mode !== 'history' || !this.base) return pathname;
    if (pathname === this.base) return '/';
    if (pathname.startsWith(`${this.base}/`)) return pathname.slice(this.base.length) || '/';
    return pathname;
  }

  add(route) {
    const hasRender = typeof route?.render === 'function';
    const hasLoader = typeof route?.load === 'function';
    if (!route?.path || (!hasRender && !hasLoader)) {
      throw new TypeError('Route requires path and render() or load()');
    }
    this.routes.push({ ...route, ...compilePath(route.path) });
    return this;
  }

  /** Ambil fungsi render dari rute; jalankan load() (lazy) sekali lalu di-cache. */
  async getRenderer(route, path = this.getPath()) {
    if (typeof route.render === 'function') return route.render;
    if (typeof route.load !== 'function') throw new TypeError(`Rute "${route.path}" butuh render() atau load()`);
    this.events?.emit('route:loading', { path, route });
    const loaded = await route.load();
    const candidate = loaded?.default ?? loaded;
    const render = typeof candidate === 'function' ? candidate : candidate?.render;
    if (typeof render !== 'function') throw new Error(`load() pada rute "${route.path}" tidak menghasilkan render()`);
    route.render = render;
    route.loaded = true;
    return render;
  }

  /** Muat lebih awal modul sebuah rute tanpa merender (untuk prefetch). */
  async preload(path) {
    const found = this.match(path);
    if (!found) return false;
    await this.getRenderer(found.route, path);
    return true;
  }

  getPath() {
    if (this.mode === 'hash') return location.hash.slice(1).split('?')[0] || '/';
    return this.#stripBase(location.pathname);
  }

  match(path = this.getPath()) {
    const pathname = path.split('?')[0] || '/';
    for (const route of this.routes) {
      const match = pathname.match(route.regex);
      if (match) return { route, params: Object.fromEntries(route.keys.map((key, index) => [key, decodeURIComponent(match[index + 1])])) };
    }
    return null;
  }

  async resolve() {
    const path = this.getPath();
    const found = this.match(path);
    this.events?.emit('route:before', { path, ...found });
    if (!found) {
      this.events?.emit('route:notFound', { path });
      return false;
    }
    const context = {
      path,
      params: found.params,
      query: Object.fromEntries(new URLSearchParams(location.search)),
      route: found.route,
      // Data yang dikirim lewat navigate(path, { state }) — history.state otomatis
      // ikut browser (termasuk saat tombol back/forward), tidak perlu kita simpan sendiri.
      state: history.state
    };
    if (found.route.beforeEnter && await found.route.beforeEnter(context) === false) return false;
    const render = await this.getRenderer(found.route, path);
    const content = await render(context);
    this.mount(content, found.route.name ?? path);
    this.events?.emit('route:after', { ...context, content });
    return true;
  }

  /**
   * Cari/bikin kontainer mount. Dipakai atribut `data-sekat-view`, BUKAN kelas CSS —
   * supaya tidak ada nama kelas yang dipaksakan ke markup, apa pun CSS framework yang dipakai.
   */
  getView() {
    if (!this.root) return null;
    let view = this.root.querySelector(':scope > [data-sekat-view]');
    if (!view) {
      view = document.createElement('div');
      view.setAttribute('data-sekat-view', '');
      this.root.append(view);
    }
    if (!view.hasAttribute('role')) view.setAttribute('role', 'main');
    return view;
  }

  mount(content, name = 'page') {
    const view = this.getView();
    if (!view) return null;
    const page = document.createElement('section');
    page.dataset.page = name;
    page.tabIndex = -1;
    if (typeof content === 'string') page.innerHTML = content;
    else if (content instanceof Node) page.append(content);
    view.replaceChildren(page);
    nextFrame(() => {
      page.setAttribute('data-sekat-active', '');
      // pindahkan fokus ke konten agar screen reader & keyboard tidak tertinggal
      if (this.focusOnNavigate) page.focus({ preventScroll: true });
    });
    this.current = page;
    this.events?.emit('page:init', { name, element: page });
    return page;
  }

  back() {
    history.back();
    return this;
  }

  /**
   * @param {{ replace?: boolean, state?: any }} [options]
   *   `state` — data bebas yang mau dikirim ke rute tujuan, dibaca lewat
   *   `context.state` di render(). Dibawa oleh history.pushState/replaceState
   *   sendiri (ikut tombol back/forward), bukan state buatan Sekat JS.
   */
  navigate(path, { replace = false, state = null } = {}) {
    const target = path.startsWith('/') ? path : `/${path}`;
    // pushState/replaceState dipakai agar tidak terjadi render ganda dari event hashchange.
    const url = this.mode === 'hash' ? `#${target}` : `${this.base}${target}`;
    history[replace ? 'replaceState' : 'pushState'](state, '', url);
    return this.resolve();
  }

  start() {
    if (this.started) return this;
    this.started = true;
    addEventListener(this.mode === 'hash' ? 'hashchange' : 'popstate', this.handlePopState);
    document.addEventListener('click', this.handleLink);
    return this.resolve();
  }

  stop() {
    if (!this.started) return this;
    removeEventListener(this.mode === 'hash' ? 'hashchange' : 'popstate', this.handlePopState);
    document.removeEventListener('click', this.handleLink);
    this.started = false;
    return this;
  }
}
