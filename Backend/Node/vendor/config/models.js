import { Post } from '../src/Model/post.js';
import { User } from '../src/Model/user.js';
import { AuthToken } from '../src/Model/authToken.js';
import { AuditLog } from '../src/Model/auditLog.js';
import { EmailToken } from '../src/Model/emailToken.js';
import { ApiToken } from '../src/Model/apiToken.js';
import { ApiGrant } from '../src/Model/apiGrant.js';
import { Setting } from '../src/Model/setting.js';

/**
 * Daftar Model yang dikelola mesin. Semua Model di sini membuat tabel saat
 * `node vendor/bin/migrate.js`. Hanya Model dengan exposed:true yang
 * mendapat route CRUD otomatis. Padanan vendor/config/models.php.
 *
 * Key di sini (nama relasi, mis. "User") dipakai modelsByName() di
 * bootstrap.js untuk resolve relasi belongsTo/hasMany di Model/post.js —
 * padanan class-string<Model> PHP, tapi lewat nama string karena ES module
 * tidak punya cara semudah PHP untuk referensi "kelas" tanpa circular import.
 */
export const models = { Post, User, AuthToken, AuditLog, EmailToken, ApiToken, ApiGrant, Setting };
export const modelList = Object.values(models);
