import { readFileSync, existsSync } from 'node:fs';
import { dirname } from 'node:path';
import { locatePage } from '../Core/htmlPages.js';
import { renderPartials } from '../Core/partials.js';
import { ogEnsure } from '../Core/openGraph.js';
import { siteTitle } from '../Core/settings.js';
import { Response } from '../Core/response.js';

/** Padanan App\Controller\PageController. publicDir ditentukan sekali oleh pemanggil (bootstrap), bukan lookup Env statis seperti PHP. */
export class PageController {
  #publicDir;

  constructor(publicDir) {
    this.#publicDir = publicDir;
  }

  async home(params, request) {
    return this.show({ page: 'index' }, request);
  }

  async show(params, request) {
    const found = this.#locate(urlPath(params));
    if (found === null) return this.#notFound(request);
    return Response.html(await this.#prepare(readFileSync(found.file, 'utf8'), found.directory, dirname(found.file), request));
  }

  has(urlPathValue) {
    return this.#locate(urlPathValue) !== null;
  }

  async html(htmlValue, request) {
    return Response.html(await this.#prepare(htmlValue, '', null, request));
  }

  async missing(request) {
    return this.#notFound(request);
  }

  async #notFound(request) {
    let fallback = `${this.#publicDir}/theme/404.html`;
    if (!existsSync(fallback)) fallback = `${this.#publicDir}/404.html`;
    if (!existsSync(fallback)) return Response.error('PAGE_NOT_FOUND', 'Halaman tidak ditemukan', 404);
    return Response.html(await this.#prepare(readFileSync(fallback, 'utf8'), '', dirname(fallback), request), 404);
  }

  /** Kulit situs ada di public/theme. Folder aplikasi di public (dashboard) tetap di tempatnya. */
  #locate(urlPathValue) {
    const first = urlPathValue.replace(/^\/+/, '').split('/')[0] ?? '';
    if (first !== '' && first !== 'theme' && existsSync(`${this.#publicDir}/${first}`)) {
      return locatePage(this.#publicDir, urlPathValue);
    }
    return locatePage(`${this.#publicDir}/theme`, urlPathValue);
  }

  async #prepare(html, directory, partialDir, request) {
    const pageDir = partialDir ?? (this.#publicDir + (directory ? '/' + directory : ''));
    html = await this.#applyTitle(this.#withBase(renderPartials(html, pageDir, 0, this.#publicDir), directory, request));
    html = html.replace(/__APP_ORIGIN__/g, escapeHtml(request.appOrigin()));
    return ogEnsure(html, request.pageUrl());
  }

  async #applyTitle(html) {
    const site = await siteTitle();
    if (!site) return html;

    return html.replace(/<title>([\s\S]*?)<\/title>/i, (match, inner) => {
      const current = inner.trim();
      if (current === '') return `<title>${escapeHtml(site)}</title>`;
      if (current.includes(site)) return match;
      return `<title>${current} — ${escapeHtml(site)}</title>`;
    });
  }

  #withBase(html, directory, request) {
    let base = '/';
    if (directory) base += directory.replace(/^\/+|\/+$/g, '') + '/';

    if (/<base\s/i.test(html)) return html;
    return html.replace(/<head>/i, `<head><base href="${escapeHtml(base)}">`);
  }
}

function urlPath(params) {
  const page = String(params.page ?? '').replace(/^\/+|\/+$/g, '');
  const rest = String(params.rest ?? '').replace(/^\/+|\/+$/g, '');
  if (page === '' && rest === '') return 'index';
  if (page === '') return rest;
  return rest === '' ? page : `${page}/${rest}`;
}

function escapeHtml(value) {
  return String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
