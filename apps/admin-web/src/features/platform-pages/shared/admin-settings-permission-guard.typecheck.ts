import { PlatformPermissionCode } from '@nuanyi/shared-kernel';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ADMIN_SETTINGS_PERMISSION_ENTRYPOINTS } from './admin-permission-facade';

const projectRoot = process.cwd();
const sourceFiles = {
  facade: 'src/features/platform-pages/shared/admin-permission-facade.ts',
  rolesPage: 'src/features/platform-pages/settings/roles-page.tsx',
  logsPage: 'src/features/platform-pages/settings/logs-page.tsx',
  configsPage: 'src/features/platform-pages/settings/configs-page.tsx',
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

if (ADMIN_SETTINGS_PERMISSION_ENTRYPOINTS.configs.futureWritePermission !== null) {
  throw new Error('Settings configs must not invent a local permission before shared-kernel/API contract lands.');
}

[
  "route: '/settings/roles'",
  'futureWritePermission: PlatformPermissionCode.RoleWrite',
  "route: '/settings/logs'",
  'futureReadPermission: PlatformPermissionCode.OperationLogRead',
  "route: '/settings/configs'",
  'futureWritePermission: null',
].forEach((requiredToken) => {
  if (!sources.facade.includes(requiredToken)) {
    throw new Error(`Settings RBAC entrypoint must stay documented in the permission facade: ${requiredToken}`);
  }
});

[
  ['roles page', sources.rolesPage, '正式权限码应走公共底座，不在页面新增'],
  ['logs page', sources.logsPage, '操作日志只做展示，不能反向驱动业务状态'],
  ['configs page', sources.configsPage, '正式系统配置契约后续应由公共底座/API 承接'],
].forEach(([label, source, requiredCopy]) => {
  if (!source.includes(requiredCopy)) {
    throw new Error(`${label} must keep settings RBAC boundary copy: ${requiredCopy}`);
  }
});

[
  ['roles page', sources.rolesPage],
  ['logs page', sources.logsPage],
  ['configs page', sources.configsPage],
].forEach(([label, source]) => {
  [
    'PlatformPermissionCode',
    'hasPlatformPermission',
    'canUseAuditReviewPermission',
    'ADMIN_SETTINGS_PERMISSION_ENTRYPOINTS',
    'permissions.includes(',
    'permissionCode',
    'PermissionCode',
    'roleName',
    'adminRole',
    'accountName',
    'currentUserRole',
  ].forEach((forbiddenToken) => {
    if ((source as string).includes(forbiddenToken)) {
      throw new Error(`${label} must not inline RBAC permission checks in page TSX before session contract lands: ${forbiddenToken}`);
    }
  });
});
