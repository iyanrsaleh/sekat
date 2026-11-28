export class PageManager {
  constructor({ root, events } = {}) { this.root = root; this.events = events; this.current = null; }

  show(content, { name = 'page', transition = true } = {}) {
    if (!this.root) throw new Error('PageManager requires a root element');
    this.events?.emit('page:before', { name, previous: this.current });
    let view = this.root.querySelector(':scope > [data-sekat-view]');
    if (!view) {
      view = document.createElement('div');
      view.setAttribute('data-sekat-view', '');
      this.root.append(view);
    }
    const page = document.createElement('section');
    page.dataset.page = name;
    if (typeof content === 'string') page.innerHTML = content;
    else if (content instanceof Node) page.append(content);
    view.replaceChildren(page);
    if (transition) requestAnimationFrame(() => page.setAttribute('data-sekat-active', ''));
    else page.setAttribute('data-sekat-active', '');
    this.current = page;
    this.events?.emit('page:init', page);
    this.events?.emit('page:after', page);
    return page;
  }

  clear() { this.root?.replaceChildren(); this.current = null; }
}
