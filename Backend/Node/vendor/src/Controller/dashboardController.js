import { readFileSync, existsSync } from 'node:fs';
import { locatePage } from '../Core/htmlPages.js';
import { renderPartials } from '../Core/partials.js';
import { siteTitle } from '../Core/settings.js';
import { Response } from '../Core/response.js';

/**
 * Area admin (dashboard), terpisah dari halaman publik. Halaman dibaca dari
 * public/dashboard/, akses data via API yang sudah dilindungi (admin) seperti
 * /api/stats dan /api/audit-logs. Padanan App\Controller\DashboardController.
 */
export class DashboardController {
  #dashboardDir;

  constructor(dashboardDir) {
    this.#dashboardDir = dashboardDir;
  }

  async index(params, request) {
    return this.#renderPath('', request);
  }

  async show(params, request) {
    const page = String(params.page ?? '').replace(/^\/+|\/+$/g, '');
    const rest = String(params.rest ?? '').replace(/^\/+|\/+$/g, '');
    const path = page === '' ? rest : (rest === '' ? page : `${page}/${rest}`);
    return this.#renderPath(path, request);
  }

  async #renderPath(urlPathValue, request) {
    const found = locatePage(this.#dashboardDir, urlPathValue === '' ? 'index' : urlPathValue);
    if (found === null) return this.#missing(request);
    return Response.html(await this.#prepare(readFileSync(found.file, 'utf8'), found.directory, request));
  }

  async #missing(request) {
    const file = `${this.#dashboardDir}/404.html`;
    if (!existsSync(file)) return Response.error('PAGE_NOT_FOUND', 'Halaman tidak ditemukan', 404);
    return Response.html(await this.#prepare(readFileSync(file, 'utf8'), '', request), 404);
  }

  async #prepare(html, directory, request) {
    const pageDir = this.#dashboardDir + (directory ? '/' + directory : '');
    html = await this.#applyTitle(this.#withBase(renderPartials(html, pageDir, 0, this.#dashboardDir)));
    return html.replace(/__APP_ORIGIN__/g, escapeHtml(request.appOrigin()));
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

  #withBase(html) {
    // Base diarahkan ke folder dashboard, sehingga asset relatif
    // (assets/...) memuat dari public/dashboard/assets/ bukan public/assets/.
    if (/<base\s/i.test(html)) return html;
    return html.replace(/<head>/i, '<head><base href="/dashboard/">');
  }
}

function escapeHtml(value) {
  return String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
