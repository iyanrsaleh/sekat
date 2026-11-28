export class ModuleRegistry {
  #modules = new Map();

  register(name, module) {
    if (!name || module == null) throw new TypeError('A module name and value are required');
    if (this.#modules.has(name)) throw new Error(`Module already registered: ${name}`);
    this.#modules.set(name, module);
    return module;
  }

  get(name) { return this.#modules.get(name); }
  has(name) { return this.#modules.has(name); }
  remove(name) { return this.#modules.delete(name); }
  entries() { return [...this.#modules.entries()]; }
}
