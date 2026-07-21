import { PlatformPermissionCode } from '@nuanyi/shared-kernel';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ADMIN_SETTINGS_PERMISSION_ENTRYPOINTS } from './admin-permission-facade';

const projectRoot = process.cwd();
const sourceFiles = {
  facade: 'src/features/platform-pages/shared/admin-permission-facade.ts',
  rolesPage: 'src/features/platform-pages/settings/roles-page.tsx',
  logsPage: 'src/features/platform-pages/settings/logs-page.tsx',
} as const;

const sources = Object.fromEntries(
  Object.entries(sourceFiles).map(([key, file]) => [key, readFileSync(join(projectRoot, file), 'utf8')]),
) as Record<keyof typeof sourceFiles, string>;

if (ADMIN_SETTINGS_PERMISSION_ENTRYPOINTS.roles.futureWritePermission !== PlatformPermissionCode.RoleWrite) {
  throw new Error('Settings roles future write permission must reuse shared-kernel RoleWrite.');
}

if (ADMIN_SETTINGS_PERMISSION_ENTRYPOINTS.logs.futureReadPermission !== PlatformPermissionCode.OperationLogRead) {
  throw new Error('Settings logs future read permission must reuse shared-kernel OperationLogRead.');
}

[
  "route: '/settings/roles'",
  'futureWritePermission: PlatformPermissionCode.RoleWrite',
  "route: '/settings/logs'",
  'futureReadPermission: PlatformPermissionCode.OperationLogRead',
].forEach((requiredToken) => {
  if (!sources.facade.includes(requiredToken)) {
    throw new Error(`Settings RBAC entrypoint must stay documented in the permission facade: ${requiredToken}`);
  }
});

[
  ['roles page', sources.rolesPage, 'canAccess(PlatformPermissionCode.RoleWrite)'],
  ['logs page', sources.logsPage, 'fetchOperationLogs(query)'],
  ['logs page', sources.logsPage, 'pagination.totalItems'],
].forEach(([label, source, requiredCopy]) => {
  if (!source.includes(requiredCopy)) {
    throw new Error(`${label} must keep settings RBAC boundary copy: ${requiredCopy}`);
  }
});

[
  ['roles page', sources.rolesPage],
  ['logs page', sources.logsPage],
].forEach(([label, source]) => {
  [
    'hasPlatformPermission',
    'canUseAuditReviewPermission',
    'permissions.includes(',
    'currentUserRole',
  ].forEach((forbiddenToken) => {
    if ((source as string).includes(forbiddenToken)) {
      throw new Error(`${label} must not bypass the settings RBAC visibility boundary: ${forbiddenToken}`);
    }
  });
});
