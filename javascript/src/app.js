import { EventBus } from './events.js';
import { ModuleRegistry } from './registry.js';
import { Store } from './store.js';
import { createHttp } from './http.js';
import { deepMerge, resolveElement } from './utils.js';
import { Router } from './router.js';
import { PageManager } from './page.js';
import { createDialog } from './dialog.js';

const defaults = {
  root: '#app',
  theme: 'auto',
  router: true,
  routes: [],
  mode: 'hash',
  base: '',
  state: {},
  stateOptions: {},
  http: {}
};

export class UISekat {
  constructor(options = {}) {
    this.config = deepMerge(defaults, options);
    this.events = new EventBus();
    this.modules = new ModuleRegistry();
    this.store = new Store(this.config.state, this.config.stateOptions);
    this.http = createHttp(this.config.http);
    this.root = null;
    this.router = null;
    this.page = null;
    this.dialog = createDialog();
    this.initialized = false;
  }

  /** Snapshot state aplikasi (read-only secara konvensi). */
  get state() { return this.store.state; }

  init() {
    if (this.initialized) return this;
    this.root = resolveElement(this.config.root);
    if (!this.root) throw new Error(`Application root not found: ${this.config.root}`);
    this.setTheme(this.config.theme);
    this.store.on('change', (payload) => this.events.emit('state:change', payload));
    this.page = new PageManager({ root: this.root, events: this.events });
    this.ready = new Promise((resolve) => {
      if (!this.config.router) { resolve(this); return; }
      this.events.once('route:after', () => resolve(this));
      this.events.once('route:notFound', () => resolve(this));
    });
    if (this.config.router) {
      this.router = new Router({ routes: this.config.routes, mode: this.config.mode, base: this.config.base, root: this.root, events: this.events });
      this.router.start();
    }
    this.initialized = true;
    this.events.emit('app:init', this);
    return this;
  }

  on(name, handler) { return this.events.on(name, handler); }
  once(name, handler) { return this.events.once(name, handler); }
  off(name, handler) { return this.events.off(name, handler); }

  use(plugin) {
    if (typeof plugin === 'function') plugin(this);
    else plugin?.install?.(this);
    return this;
  }

  setTheme(theme) {
    this.config.theme = theme;
    this.root?.setAttribute('data-theme', theme);
    if (typeof document !== 'undefined') document.documentElement.setAttribute('data-theme', theme);
    this.events.emit('theme:change', theme);
    return this;
  }

  /** Muat halaman secara manual tanpa meninggalkan sistem routing. */
  show(content, options) {
    return this.page.show(content, options);
  }

  destroy() {
    this.router?.stop();
    this.events.emit('app:destroy', this);
    this.events.clear();
    this.store.clear();
    this.initialized = false;
    return this;
  }
}
