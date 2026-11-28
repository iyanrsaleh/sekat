/**
 * Satu akun satu role. Nama yang sah ada di config/roles.js.
 * Padanan App\Core\Role.
 */
export const Role = { USER: 'user', ADMIN: 'admin' };

let cached = null;

export function roleCatalog(configuredRoles) {
  if (cached !== null) return cached;

  const names = [];
  for (const name of configuredRoles ?? []) {
    if (typeof name === 'string' && name !== '') names.push(name);
  }
  if (!names.includes(Role.USER)) names.push(Role.USER);
  if (!names.includes(Role.ADMIN)) names.push(Role.ADMIN);

  cached = [...new Set(names)];
  return cached;
}

export function roleKnown(role, configuredRoles) {
  return roleCatalog(configuredRoles).includes(role);
}
