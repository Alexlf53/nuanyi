import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();
const rolesPageSource = readFileSync(join(projectRoot, 'src/features/platform-pages/settings/roles-page.tsx'), 'utf8');
const rbacClientSource = readFileSync(join(projectRoot, 'src/features/platform-pages/settings/admin-rbac-client.ts'), 'utf8');

[
  'adminRbacClient.list()',
  'adminRbacClient.save({',
  'adminRbacClient.detail(selectedRoleKey)',
  'adminRbacPermissionOptions',
  'getAdminRbacPermissionSectionTitle(permission.type)',
  'syncAdminSessionPermissionsFromRoles',
].forEach((requiredToken) => {
  if (!rolesPageSource.includes(requiredToken)) {
    throw new Error(`Admin role permission page must keep real RBAC adapter/readback boundary: ${requiredToken}`);
  }
});

[
  'GET /api/v1/admin/settings/roles',
  'GET /api/v1/admin/settings/roles/:roleId',
  'PUT /api/v1/admin/settings/roles/:roleId',
  "'/api/v1/admin/settings/roles'",
  'method: \'PUT\'',
  'Object.values(platformPermissionDefinitions)',
  'syncAdminSessionPermissionsFromRoles',
].forEach((requiredToken) => {
  if (!rbacClientSource.includes(requiredToken)) {
    throw new Error(`Admin RBAC client must keep persistent API contract: ${requiredToken}`);
  }
});

[
  'const permissionGroups =',
  'PlatformPermissionCode.DashboardRead',
  'PlatformPermissionCode.AuditRead',
  'PlatformPermissionCode.LeadRead',
  'PlatformPermissionCode.RiskRead',
  'PlatformPermissionCode.OperationLogRead',
  'PlatformPermissionCode.AuditReview',
  'PlatformPermissionCode.LeadAssign',
  'PlatformPermissionCode.LeadFollow',
  'PlatformPermissionCode.ApplicationOverrideStatus',
  'PlatformPermissionCode.RiskWrite',
  'PlatformPermissionCode.AccountWrite',
  'platformPermissionDefinitions',
].forEach((forbiddenToken) => {
  if (rolesPageSource.includes(forbiddenToken)) {
    throw new Error(`Admin role permission page must not use static permission business source: ${forbiddenToken}`);
  }
});

console.log('admin rbac role permission runtime boundary passed');
