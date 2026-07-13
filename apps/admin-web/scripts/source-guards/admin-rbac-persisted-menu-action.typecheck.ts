import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();
const read = (file: string) => readFileSync(join(projectRoot, file), 'utf8');

const visibility = read('src/features/platform-pages/shared/admin-rbac-visibility.tsx');
const shell = read('src/features/admin-shell.tsx');
const rolesPage = read('src/features/platform-pages/settings/roles-page.tsx');
const facade = read('src/features/platform-pages/shared/admin-permission-facade.ts');

[
  'adminRbacClient.list()',
  'getAdminSessionRoleCode()',
  'permissionCodes.includes(requiredPermission)',
  'return requiredPermission ? canAccess(requiredPermission) : false',
  'refresh: () => Promise<void>',
  "setStatus('no-session')",
  "setStatus('api-error')",
  "setStatus('role-not-found')",
].forEach((token) => {
  if (!visibility.includes(token)) {
    throw new Error(`Persisted RBAC visibility seam is missing: ${token}`);
  }
});

[
  'AdminRbacVisibilityProvider',
  'useAdminRbacVisibility',
  'buildVisibleAdminMenuItems',
  'visibility.canAccessRoute(activeRoute.key)',
].forEach((token) => {
  if (!shell.includes(token)) {
    throw new Error(`Admin shell must consume persisted RBAC visibility: ${token}`);
  }
});

if (shell.includes('const menuItems = [')) {
  throw new Error('Admin shell must not render an unconditional static menu.');
}

[
  'setAdminPermissionSession',
  'session === undefined ? activePermissionSession : session',
  'deny_when_session_permissions_absent',
].forEach((token) => {
  if (!facade.includes(token)) {
    throw new Error(`Admin permission facade must consume the provider API permission session: ${token}`);
  }
});

[
  'useAdminRbacVisibility',
  'PlatformPermissionCode.RoleWrite',
  'canEditRoles',
  'await refresh()',
].forEach((token) => {
  if (!rolesPage.includes(token)) {
    throw new Error(`Roles page button visibility must consume persisted RBAC: ${token}`);
  }
});

console.log('admin rbac persisted menu/action source guard passed');
