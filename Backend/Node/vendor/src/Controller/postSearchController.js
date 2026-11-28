import { Response } from '../Core/response.js';
import { Post } from '../Model/post.js';

/**
 * Contoh query kustom di luar CRUD otomatis. Padanan App\Controller\PostSearchController.
 * SQL ditulis eksplisit, parameter selalu di-bind.
 */
export class PostSearchController {
  #database;

  constructor(database) {
    this.#database = database;
  }

  async index(params, request) {
    const keyword = (request.query('q', '') ?? '').trim();
    if (keyword === '') return Response.json({ items: [], q: '' });

    const rows = await this.#database.select(
      `SELECT * FROM posts
       WHERE deleted_at IS NULL AND status = 'published'
         AND (published_at IS NULL OR published_at <= NOW())
         AND (title LIKE :title OR body LIKE :body)
       ORDER BY id DESC
       LIMIT 50`,
      { title: `%${keyword}%`, body: `%${keyword}%` },
    );

    return Response.json({ q: keyword, items: rows.map((row) => Post.serialize(row)) });
  }
}
