import { Response } from '../Core/response.js';

/** Pengaturan dasar aplikasi (admin). Padanan App\Controller\SettingsController. */
export class SettingsController {
  #settings;
  #audit;

  constructor(settings, audit = null) {
    this.#settings = settings;
    this.#audit = audit;
  }

  async index() {
    return Response.json(await this.#settings.all());
  }

  async publicIndex() {
    return Response.json(await this.#settings.publicValues());
  }

  async update(params, request) {
    const input = request.json();
    const values = await this.#settings.update(input);
    const user = request.attribute('user');
    await this.#audit?.record('settings.update', user ? Number(user.id ?? 0) : null, { keys: Object.keys(input) });
    return Response.json(values);
  }
}
