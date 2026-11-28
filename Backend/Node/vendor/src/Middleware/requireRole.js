import { HttpException } from '../Core/httpException.js';

/** Memastikan user yang sudah lolos AuthMiddleware punya role tertentu. Padanan App\Middleware\RequireRole. */
export class RequireRole {
  #role;

  constructor(role) {
    this.#role = role;
  }

  async handle(request) {
    const user = request.attribute('user');
    const role = user ? (user.role ?? '') : '';
    if (role !== this.#role) throw new HttpException(403, 'FORBIDDEN', `Butuh role ${this.#role}`);
    return null;
  }
}
