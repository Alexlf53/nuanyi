import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();

const sources = {
  apiClient: readFileSync(join(projectRoot, 'src/features/platform-pages/shared/admin-api-client.ts'), 'utf8'),
  visibility: readFileSync(join(projectRoot, 'src/features/platform-pages/shared/admin-rbac-visibility.tsx'), 'utf8'),
  rolesPage: readFileSync(join(projectRoot, 'src/features/platform-pages/settings/roles-page.tsx'), 'utf8'),
  rbacClient: readFileSync(join(projectRoot, 'src/features/platform-pages/settings/admin-rbac-client.ts'), 'utf8'),
  accountClient: readFileSync(join(projectRoot, 'src/features/platform-pages/settings/admin-account-client.ts'), 'utf8'),
} as const;

[
  ['visibility rolecode truth', sources.visibility, /roleCode|session\.roles/u],
  ['roles page rolecode truth', sources.rolesPage, /roleCode|session\.roles|currentUserRole|adminRole/u],
  ['rbac client rolecode truth', sources.rbacClient, /permissionCodes.*roleCode|roleCode.*permissionCodes/u],
  ['account client rolecode dto passthrough', sources.accountClient, /roleCode/u],
].forEach(([label, source, pattern]) => {
  if ((pattern as RegExp).test(source as string)) {
    throw new Error(`${label} must not exist: ${pattern}`);
  }
});

[
  ['visibility permissions truth', sources.visibility, 'session.permissions'],
  ['visibility route gate', sources.visibility, 'permissionCodes.includes(requiredPermission)'],
  ['roles page visibility hook', sources.rolesPage, 'useAdminRbacVisibility'],
  ['roles page role write gate', sources.rolesPage, 'canAccess(PlatformPermissionCode.RoleWrite)'],
].forEach(([label, source, token]) => {
  if (!(source as string).includes(token as string)) {
    throw new Error(`${label} missing token: ${token}`);
  }
});

[
  ['api client legacy role header constant', sources.apiClient, "export const ADMIN_SESSION_ROLE_HEADER = 'x-admin-session-role-code';"],
  ['api client legacy role getter', sources.apiClient, 'export function getAdminSessionRoleCode()'],
  ['rbac client legacy role header write', sources.rbacClient, '[ADMIN_SESSION_ROLE_HEADER]: getAdminSessionRoleCode()'],
  ['account client legacy role header write', sources.accountClient, '[ADMIN_SESSION_ROLE_HEADER]: getAdminSessionRoleCode()'],
].forEach(([label, source, token]) => {
  if (!(source as string).includes(token as string)) {
    throw new Error(`${label} must stay explicit until API-A05-RBAC-LEGACY-ROLECODE-CLEANUP-01 lands: ${token}`);
  }
});

console.log('admin rolecode truth cleanup guard passed');
