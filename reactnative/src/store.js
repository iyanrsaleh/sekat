import { EventBus } from './events.js';
import { deepMerge } from './utils.js';

const MISSING = Symbol('missing');
const SEPARATOR = '.';

/**
 * Store reaktif sederhana: state bersarang dengan path titik ("user.nama"),
 * riwayat perubahan lewat event "change", dan opsi persistensi lewat storage
 * adapter yang diteruskan sendiri (localStorage tidak ada di RN — pakai
 * AsyncStorage-sync-wrapper atau adapter lain lewat opsi `storage`).
 */
export class Store extends EventBus {
  #data;
  #options;

  constructor(initial = {}, { persistent = false, storageKey = 'sekat:state', storage = null } = {}) {
    super();
    this.#options = { persistent, storageKey, storage };
    const saved = persistent ? this.#read() : null;
    this.#data = deepMerge(deepMerge({}, saved ?? {}), initial ?? {});
    if (persistent) this.#write();
  }

  get state() { return this.#data; }

  get(path, fallback = undefined) {
    if (path == null || path === '') return this.#data;
    let cursor = this.#data;
    for (const key of String(path).split(SEPARATOR)) {
      if (cursor == null || typeof cursor !== 'object' || !(key in cursor)) return fallback;
      cursor = cursor[key];
    }
    return cursor;
  }

  has(path) {
    return this.get(path, MISSING) !== MISSING;
  }

  set(path, value) {
    if (path == null || path === '') return this.replace(value);
    const keys = String(path).split(SEPARATOR);
    let cursor = this.#data;
    for (const key of keys.slice(0, -1)) {
      if (cursor[key] == null || typeof cursor[key] !== 'object') cursor[key] = {};
      cursor = cursor[key];
    }
    const key = keys.at(-1);
    const previous = cursor[key];
    if (Object.is(previous, value)) return value;
    cursor[key] = value;
    this.#commit({ path: String(path), value, previous });
    return value;
  }

  update(path, updater) {
    if (typeof updater !== 'function') throw new TypeError('update(path, fn) membutuhkan fungsi');
    return this.set(path, updater(this.get(path)));
  }

  delete(path) {
    if (path == null || path === '') {
      this.reset();
      return true;
    }
    const keys = String(path).split(SEPARATOR);
    let cursor = this.#data;
    for (const key of keys.slice(0, -1)) {
      if (cursor == null || typeof cursor !== 'object' || !(key in cursor)) return false;
      cursor = cursor[key];
    }
    const key = keys.at(-1);
    if (cursor == null || typeof cursor !== 'object' || !(key in cursor)) return false;
    const previous = cursor[key];
    delete cursor[key];
    this.#commit({ path: String(path), value: undefined, previous });
    return true;
  }

  patch(partial = {}) {
    this.#data = deepMerge(this.#data, partial);
    this.#commit({ path: null, value: partial, previous: null });
    return this.#data;
  }

  replace(next = {}) {
    this.#data = deepMerge({}, next ?? {});
    this.#commit({ path: null, value: this.#data, previous: null });
    return this.#data;
  }

  reset() {
    this.#data = {};
    this.#commit({ path: null, value: {}, previous: null });
    return this;
  }

  subscribe(handler) {
    return this.on('change', handler);
  }

  toJSON() { return this.#data; }

  #commit(payload) {
    this.#write();
    this.emit('change', { ...payload, state: this.#data });
  }

  #storage() {
    return this.#options.storage ?? null;
  }

  #read() {
    try {
      const raw = this.#storage()?.getItem?.(this.#options.storageKey);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  #write() {
    if (!this.#options.persistent) return;
    try {
      this.#storage()?.setItem?.(this.#options.storageKey, JSON.stringify(this.#data));
    } catch {
      /* kuota penuh atau storage diblokir → abaikan */
    }
  }
}

export function createStore(initial, options) {
  return new Store(initial, options);
}
