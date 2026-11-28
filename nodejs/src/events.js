export class EventBus {
  #events = new Map();

  on(name, handler) {
    if (typeof handler !== 'function') throw new TypeError('Event handler must be a function');
    const handlers = this.#events.get(name) ?? new Set();
    handlers.add(handler);
    this.#events.set(name, handlers);
    return () => this.off(name, handler);
  }

  once(name, handler) {
    const off = this.on(name, (...args) => { off(); handler(...args); });
    return off;
  }

  off(name, handler) {
    const handlers = this.#events.get(name);
    if (!handlers) return false;
    const removed = handlers.delete(handler);
    if (!handlers.size) this.#events.delete(name);
    return removed;
  }

  emit(name, ...args) {
    for (const handler of [...(this.#events.get(name) ?? [])]) handler(...args);
    return this;
  }

  clear() { this.#events.clear(); }
}
