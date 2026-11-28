/** Menempel user bila Bearer valid. Tanpa token, request tetap jalan sebagai publik. Padanan App\Middleware\OptionalAuth. */
export class OptionalAuth {
  #tokens;

  constructor(tokens) {
    this.#tokens = tokens;
  }

  async handle(request) {
    const token = request.bearerToken();
    if (token === null) return null;

    const user = await this.#tokens.findUserByAccessToken(token);
    if (user === null) return null;

    request.setAttribute('user', user);
    request.setAttribute('token', token);
    return null;
  }
}
