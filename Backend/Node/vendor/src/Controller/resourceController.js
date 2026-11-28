import { Response } from '../Core/response.js';
import { cacheRemember, cacheFlush } from '../Core/cache.js';
import { exportCsv, exportXlsx } from '../Core/exporter.js';

const RESERVED_QUERY = ['page', 'per_page', 'sort', 'order', 'with', 'format'];

/** Controller generik untuk semua Model. Padanan App\Controller\ResourceController. */
export class ResourceController {
  #model;
  #repository;
  #audit;

  constructor(model, repository, audit = null) {
    this.#model = model;
    this.#repository = repository;
    this.#audit = audit;
  }

  /** Mendukung ?page=1&per_page=20&sort=id&order=desc dan filter per field. */
  async index(params, request) {
    if ((await this.#repository.ensureSlugs()) > 0) {
      cacheFlush('crud/' + this.#model.resource());
    }

    const filters = {};
    for (const field of this.#model.fieldNames()) {
      if (RESERVED_QUERY.includes(field)) continue;
      const value = request.query(field);
      if (value !== null && value !== '') filters[field] = String(value);
    }

    const args = [
      Number(request.query('page', 1)),
      Number(request.query('per_page', 20)),
      filters,
      String(request.query('sort', 'id')),
      String(request.query('order', 'desc')),
      this.#with(request),
      this.#publishedOnly(request),
    ];

    const namespace = 'crud/' + this.#model.resource();
    const cacheKey = JSON.stringify(args);

    const data = await cacheRemember(namespace, cacheKey, 15, () => this.#repository.paginate(...args));

    return Response.json(data);
  }

  async show(params, request) {
    const id = Number(params.id ?? 0);
    const withRelations = this.#with(request);

    if (this.#publishedOnly(request)) {
      const row = await this.#repository.findPublished(id, withRelations);
      return row === null ? this.#missing() : Response.json(row);
    }

    return this.#found(id, withRelations);
  }

  /** Ekspor data ke CSV/XLSX (admin). ?format=csv|xlsx, ?per_page=jumlah. */
  async export(params, request) {
    const format = String(request.query('format', 'csv')).toLowerCase();
    const perPage = Math.min(5000, Math.max(1, Number(request.query('per_page', 500))));

    const headers = {};
    for (const field of this.#model.fieldNames()) {
      headers[field] = this.#model.fields()[field]?.label ?? field;
    }

    const result = await this.#repository.paginate(1, perPage, {}, 'id', 'desc');
    const rows = result.items;
    const stamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 15);

    if (format === 'xlsx') {
      return Response.raw(exportXlsx(rows, headers), 200, {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="${this.#model.resource()}-${stamp}.xlsx"`,
      });
    }

    return Response.raw(exportCsv(rows, headers), 200, {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${this.#model.resource()}-${stamp}.csv"`,
    });
  }

  async store(params, request) {
    cacheFlush('crud/' + this.#model.resource());
    const row = await this.#repository.create(request.json());
    await this.#auditRecord(request, row.id ?? null, 'create');
    return Response.json(row, 201);
  }

  async update(params, request) {
    const id = Number(params.id ?? 0);
    if ((await this.#repository.find(id)) === null) return this.#missing();

    cacheFlush('crud/' + this.#model.resource());
    const row = await this.#repository.update(id, request.json());
    await this.#auditRecord(request, id, 'update');
    return Response.json(row);
  }

  async destroy(params, request) {
    const force = ['1', 'true', 'yes'].includes(String(request.query('force', false)).toLowerCase());

    if (!(await this.#repository.delete(Number(params.id ?? 0), force))) return this.#missing();

    cacheFlush('crud/' + this.#model.resource());
    await this.#auditRecord(request, Number(params.id ?? 0), force ? 'force_delete' : 'delete');
    return Response.noContent();
  }

  async restore(params, request) {
    const row = await this.#repository.restore(Number(params.id ?? 0));
    if (row === null) return this.#missing();

    cacheFlush('crud/' + this.#model.resource());
    await this.#auditRecord(request, row.id ?? null, 'restore');
    return Response.json(row);
  }

  async #auditRecord(request, id, action) {
    if (!this.#audit) return;
    const user = request.attribute('user');
    await this.#audit.record(`${this.#model.resource()}.${action}`, user ? Number(user.id ?? 0) : null, id === null ? {} : { id: Number(id) });
  }

  /** Orang luar hanya melihat baris published bila model punya field status. Admin tetap melihat draf. */
  #publishedOnly(request) {
    if (!this.#model.fieldNames().includes('status')) return false;
    const user = request.attribute('user');
    return !(user && user.role === 'admin');
  }

  #with(request) {
    const raw = String(request.query('with', '')).trim();
    if (raw === '') return [];
    return raw.split(',').map((v) => v.trim()).filter(Boolean);
  }

  async #found(id, withRelations) {
    const row = await this.#repository.find(id, withRelations);
    return row === null ? this.#missing() : Response.json(row);
  }

  #missing() {
    const short = this.#model.resource().toUpperCase().replace(/[^A-Z0-9]/g, '_');
    return Response.error(`${short}_NOT_FOUND`, 'Data tidak ditemukan', 404);
  }
}
