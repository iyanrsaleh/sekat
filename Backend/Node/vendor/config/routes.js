import { join } from 'node:path';
import { Database } from '../src/Core/database.js';
import { databaseConfig } from './database.js';
import { appConfig } from './app.js';
import { oauthConfig } from './oauth.js';
import { mailConfig } from './mail.js';
import { proxyConfig } from './proxy.js';
import { upstreams } from './upstreams.js';
import { models, modelList } from './models.js';
import { roles } from './roles.js';
import { env } from '../src/Core/env.js';

import { SystemController } from '../src/Controller/systemController.js';
import { AuthController } from '../src/Controller/authController.js';
import { CsrfController } from '../src/Controller/csrfController.js';
import { MeController } from '../src/Controller/meController.js';
import { SettingsController } from '../src/Controller/settingsController.js';
import { ApiTokenController } from '../src/Controller/apiTokenController.js';
import { UploadController } from '../src/Controller/uploadController.js';
import { ResourceController } from '../src/Controller/resourceController.js';
import { ProxyController } from '../src/Controller/proxyController.js';
import { PostSearchController } from '../src/Controller/postSearchController.js';
import { PageController } from '../src/Controller/pageController.js';
import { PermalinkController } from '../src/Controller/permalinkController.js';
import { DashboardController } from '../src/Controller/dashboardController.js';

import { AuthMiddleware } from '../src/Middleware/authMiddleware.js';
import { RequireRole } from '../src/Middleware/requireRole.js';
import { RateLimitMiddleware } from '../src/Middleware/rateLimitMiddleware.js';
import { CsrfMiddleware } from '../src/Middleware/csrfMiddleware.js';
import { OptionalAuth } from '../src/Middleware/optionalAuth.js';
import { PublicReadGate } from '../src/Middleware/publicReadGate.js';
import { ApiTokenMiddleware } from '../src/Middleware/apiTokenMiddleware.js';

import { UserRepository } from '../src/Repository/userRepository.js';
import { TokenRepository } from '../src/Repository/tokenRepository.js';
import { EmailTokenRepository } from '../src/Repository/emailTokenRepository.js';
import { AuditRepository } from '../src/Repository/auditRepository.js';
import { SettingRepository } from '../src/Repository/settingRepository.js';
import { ApiTokenRepository } from '../src/Repository/apiTokenRepository.js';
import { CrudRepository } from '../src/Repository/crudRepository.js';

import { ProxyClient } from '../src/Proxy/proxyClient.js';
import { setSettingsSource } from '../src/Core/settings.js';
import { setCacheDirectory } from '../src/Core/cache.js';
import { setQueueDirectory } from '../src/Core/queue.js';
import { setMailDirectory } from '../src/Core/mailer.js';
import { RateLimiter } from '../src/Core/rateLimiter.js';

function modelsByName(name) {
  const model = models[name];
  if (!model) throw new Error(`Model "${name}" tidak terdaftar di vendor/config/models.js`);
  return model;
}

/**
 * Padanan vendor/config/routes.php. root adalah folder Backend/Node (akar
 * proyek ini), dipakai untuk path public/, storage/, dsb.
 */
export function buildRouter(router, root) {
  const database = Database.fromConfig(databaseConfig);

  setCacheDirectory(join(root, 'vendor/storage/cache'));
  setQueueDirectory(join(root, 'vendor/storage/queue'));
  setMailDirectory(join(root, 'vendor/storage/mail'));

  const users = new UserRepository(database, roles);
  const tokens = new TokenRepository(database);
  const auth = new AuthMiddleware(tokens);
  const csrf = new CsrfMiddleware();
  const audit = new AuditRepository(database);
  const authController = new AuthController(
    users, tokens, audit, new EmailTokenRepository(database),
    appConfig.debug, Boolean(env('AUTH_COOKIE_REFRESH')), oauthConfig.google.client_id, mailConfig,
  );
  const rateLimit = new RateLimitMiddleware(new RateLimiter(join(root, 'vendor/storage/cache')), 10, 60);
  const adminOnly = new RequireRole('admin');
  const settingsRepo = new SettingRepository(database);
  setSettingsSource(settingsRepo);
  const settingsController = new SettingsController(settingsRepo, audit);
  const apiTokens = new ApiTokenRepository(database);
  const apiTokenController = new ApiTokenController(apiTokens, settingsRepo);
  const optionalAuth = new OptionalAuth(tokens);
  const publicRead = new PublicReadGate(settingsRepo, apiTokens);

  const publicDir = join(root, 'public');

  // API sistem
  const system = new SystemController(database, appConfig, join(root, 'vendor/storage/cache'), join(root, 'vendor/storage/queue'));
  router.get('/api/ping', (p, r) => system.ping(p, r));
  router.get('/api/health', (p, r) => system.health(p, r));
  router.get('/api/stats', (p, r) => system.stats(p, r), [auth, adminOnly]);

  // Auth
  router.post('/api/auth/login', (p, r) => authController.login(p, r), [rateLimit]);
  router.get('/api/auth/google', (p, r) => authController.googleClient(p, r));
  router.post('/api/auth/google', (p, r) => authController.google(p, r), [rateLimit]);
  router.post('/api/auth/register', (p, r) => authController.register(p, r), [rateLimit]);
  router.post('/api/auth/refresh', (p, r) => authController.refresh(p, r), [csrf, rateLimit]);
  router.post('/api/auth/verify-email', (p, r) => authController.verifyEmail(p, r), [rateLimit]);
  router.post('/api/auth/forgot-password', (p, r) => authController.forgotPassword(p, r), [rateLimit]);
  router.post('/api/auth/reset-password', (p, r) => authController.resetPassword(p, r), [rateLimit]);
  router.post('/api/auth/logout', (p, r) => authController.logout(p, r), [csrf, auth]);

  const uploads = new UploadController(join(root, 'vendor/storage/uploads'));
  const meController = new MeController(users, uploads, audit, tokens);
  router.get('/api/me', (p, r) => meController.show(p, r), [auth]);
  router.put('/api/me', (p, r) => meController.updateProfile(p, r), [csrf, auth]);
  router.post('/api/me/logout-all', (p, r) => meController.logoutAll(p, r), [csrf, auth]);
  router.post('/api/me/avatar', (p, r) => meController.updateAvatar(p, r), [auth]);
  router.put('/api/me/password', (p, r) => meController.changePassword(p, r), [csrf, auth]);
  router.get('/api/csrf', (p, r) => new CsrfController().token(p, r));

  // Pengaturan dasar
  router.get('/api/settings/public', (p, r) => settingsController.publicIndex(p, r));
  router.get('/api/settings', (p, r) => settingsController.index(p, r), [auth, adminOnly]);
  router.put('/api/settings', (p, r) => settingsController.update(p, r), [csrf, auth, adminOnly]);

  // Token API (admin): nama + masa berlaku + grant
  router.get('/api/api-tokens', (p, r) => apiTokenController.index(p, r), [auth, adminOnly]);
  router.post('/api/api-tokens', (p, r) => apiTokenController.store(p, r), [csrf, auth, adminOnly]);
  router.delete('/api/api-tokens/{name}', (p, r) => apiTokenController.destroy(p, r), [csrf, auth, adminOnly]);
  router.get('/api/api-lock', (p, r) => apiTokenController.lockShow(p, r), [auth, adminOnly]);
  router.put('/api/api-lock', (p, r) => apiTokenController.lockSave(p, r), [csrf, auth, adminOnly]);
  router.get('/api/api-grants', (p, r) => apiTokenController.grantsIndex(p, r), [auth, adminOnly]);
  router.post('/api/api-grants', (p, r) => apiTokenController.grantStore(p, r), [csrf, auth, adminOnly]);
  router.delete('/api/api-grants/{name}/{kind}/{resource}', (p, r) => apiTokenController.grantDestroy(p, r), [csrf, auth, adminOnly]);

  // Contoh resource yang dilindungi token API (grant 'api/protected')
  router.get('/api/protected', (p, r) => system.ping(p, r), [new ApiTokenMiddleware(apiTokens, 'api', 'protected')]);

  // Upload (tulis admin, baca publik)
  router.post('/api/uploads', (p, r) => uploads.store(p, r), [auth, adminOnly]);
  router.get('/api/uploads', (p, r) => uploads.index(p, r), [auth, adminOnly]);
  router.get('/api/uploads/{year}/{month}/{name}', (p, r) => uploads.show(p, r));
  router.delete('/api/uploads/{year}/{month}/{name}', (p, r) => uploads.destroy(p, r), [csrf, auth, adminOnly]);

  // Audit log (baca saja, admin)
  const auditResource = new ResourceController(models.AuditLog, new CrudRepository(database, models.AuditLog, modelsByName, publicDir));
  router.get('/api/audit-logs', (p, r) => auditResource.index(p, r), [auth, adminOnly]);

  // Query kustom (didahulukan sebelum rute resource)
  const postSearch = new PostSearchController(database);
  router.get('/api/posts/search', (p, r) => postSearch.index(p, r), [publicRead]);

  // Auto CRUD: satu Model = satu resource (hanya Model exposed)
  for (const model of modelList) {
    if (!model.exposed()) continue;

    const resource = model.resource();
    const controller = new ResourceController(model, new CrudRepository(database, model, modelsByName, publicDir), audit);
    const readGate = [optionalAuth, publicRead];

    router.get(`/api/${resource}`, (p, r) => controller.index(p, r), readGate);
    router.post(`/api/${resource}`, (p, r) => controller.store(p, r), [csrf, auth, adminOnly]);
    router.get(`/api/${resource}/export`, (p, r) => controller.export(p, r), [auth, adminOnly]);
    router.get(`/api/${resource}/{id}`, (p, r) => controller.show(p, r), readGate);
    router.put(`/api/${resource}/{id}`, (p, r) => controller.update(p, r), [csrf, auth, adminOnly]);
    router.patch(`/api/${resource}/{id}`, (p, r) => controller.update(p, r), [csrf, auth, adminOnly]);
    router.delete(`/api/${resource}/{id}`, (p, r) => controller.destroy(p, r), [csrf, auth, adminOnly]);
    router.post(`/api/${resource}/{id}/restore`, (p, r) => controller.restore(p, r), [csrf, auth, adminOnly]);
  }

  // Proxy: /api/{alias}/{path} diteruskan ke URL tujuan (alias tidak bocorkan host)
  const envUpstreams = env('NX_PROXY_UPSTREAMS');
  const proxyUpstreams = envUpstreams ? safeJsonObject(envUpstreams) : upstreams;
  const proxy = new ProxyController(proxyConfig.aliases, proxyUpstreams, new ProxyClient());

  for (const alias of proxyConfig.aliases) {
    router.any(`/api/${alias}`, (p, r) => proxy.dispatch({ alias, ...p }, r));
    router.any(`/api/${alias}/{path:.*}`, (p, r) => proxy.dispatch({ alias, ...p }, r));
  }

  router.any('/api/{path:.*}', (p, r) => system.notFound(p, r));

  // Dashboard (area admin) — dipisah dari halaman publik
  const dashboard = new DashboardController(join(publicDir, 'dashboard'));
  router.get('/dashboard', (p, r) => dashboard.index(p, r));
  router.get('/dashboard/{page}', (p, r) => dashboard.show(p, r));
  router.get('/dashboard/{page}/{rest:.*}', (p, r) => dashboard.show(p, r));

  // /<slug> -> public/theme/<slug>.html, atau halaman tautan Model (slug+title)
  const permalink = new PermalinkController(database, modelList, modelsByName, publicDir, join(root, 'vendor/templates/permalink.html'));
  router.get('/', (p, r) => new PageController(publicDir).home(p, r));
  router.get('/{page}', (p, r) => permalink.show(p, r));
  router.get('/{page}/{rest:.*}', (p, r) => new PageController(publicDir).show(p, r));

  return { database };
}

function safeJsonObject(text) {
  try {
    const parsed = JSON.parse(text);
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}
