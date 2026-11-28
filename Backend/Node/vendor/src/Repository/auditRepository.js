export class AuditRepository {
  #database;

  constructor(database) {
    this.#database = database;
  }

  async record(action, userId = null, meta = {}, ip = 'cli') {
    await this.#database.execute(
      'INSERT INTO audit_logs (action, user_id, ip, meta) VALUES (:action, :user_id, :ip, :meta)',
      { action, user_id: userId, ip, meta: Object.keys(meta).length === 0 ? null : JSON.stringify(meta) },
    );
  }
}
