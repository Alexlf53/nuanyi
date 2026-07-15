import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();

const pageSourceFiles = {
  companyAuditPage: 'src/features/platform-pages/audit/audit-page.tsx',
  companyAuditTable: 'src/features/platform-pages/audit/company-audit-table.tsx',
  companyDetailDrawer: 'src/features/platform-pages/audit/company-detail-drawer.tsx',
  jobAuditPage: 'src/features/platform-pages/audit/job-audit-page.tsx',
  jobAuditTable: 'src/features/platform-pages/audit/job-audit-table.tsx',
  disabilityAuditPage: 'src/features/platform-pages/audit/disability-certification-audit-page.tsx',
  leadsPage: 'src/features/platform-pages/leads/leads-page.tsx',
  leadActionRenderer: 'src/features/platform-pages/leads/lead-pool-action-renderer.tsx',
  leadActionDialogs: 'src/features/platform-pages/leads/lead-pool-action-dialogs.tsx',
  settingsRolesPage: 'src/features/platform-pages/settings/roles-page.tsx',
  settingsLogsPage: 'src/features/platform-pages/settings/logs-page.tsx',
  settingsConfigsPage: 'src/features/platform-pages/settings/configs-page.tsx',
  settingsAccountsPage: 'src/features/platform-pages/settings/accounts-page.tsx',
} as const;

const supportSourceFiles = {
  permissionFacade: 'src/features/platform-pages/shared/admin-permission-facade.ts',
  adminShell: 'src/features/admin-shell.tsx',
  leadActionRenderer: 'src/features/platform-pages/leads/lead-pool-action-renderer.tsx',
  leadPolicy: 'src/features/platform-pages/leads/lead-pool-policy.ts',
} as const;

const pageSources = Object.fromEntries(
  Object.entries(pageSourceFiles).map(([key, file]) => [key, readFileSync(join(projectRoot, file), 'utf8')]),
) as Record<keyof typeof pageSourceFiles, string>;

const supportSources = Object.fromEntries(
  Object.entries(supportSourceFiles).map(([key, file]) => [key, readFileSync(join(projectRoot, file), 'utf8')]),
) as Record<keyof typeof supportSourceFiles, string>;

const settingsAccountsRoutePath = join(projectRoot, 'src/app/settings/accounts/page.tsx');
if (!existsSync(settingsAccountsRoutePath)) {
  throw new Error('Settings accounts route must exist after account runtime landed.');
}

[
  "path: '/audit/disability-certifications'",
  "path: '/audit/job-postings'",
  "path: '/audit/company-onboarding'",
  "path: '/leads'",
  "path: '/settings/roles'",
].forEach((requiredRoute) => {
  if (!supportSources.adminShell.includes(requiredRoute)) {
    throw new Error(`Admin shell must keep route metadata for current platform modules: ${requiredRoute}`);
  }
});

if (!pageSources.settingsAccountsPage.includes('fetchAdminAccountList')) {
  throw new Error('Settings accounts page must keep the real account list adapter entrypoint.');
}

[
  ['lead action renderer', supportSources.leadActionRenderer, 'canUseLeadActionPermission(action, permissionSession)'],
  ['lead safe copy policy', supportSources.leadPolicy, 'getSafeLeadPoolActionErrorMessage'],
  ['roles page', pageSources.settingsRolesPage, 'useAdminRbacVisibility'],
  ['roles page', pageSources.settingsRolesPage, 'canAccess(PlatformPermissionCode.RoleWrite)'],
  ['permission facade default', supportSources.permissionFacade, "export const ADMIN_PERMISSION_FACADE_DEFAULT = 'deny_when_session_permissions_absent'"],
  ['permission facade fail closed', supportSources.permissionFacade, 'return Boolean(effectiveSession?.permissions?.includes(requiredPermission));'],
  ['lead assign entrypoint', supportSources.permissionFacade, 'assign: PlatformPermissionCode.LeadAssign'],
  ['lead followup entrypoint', supportSources.permissionFacade, 'followup: PlatformPermissionCode.LeadFollow'],
  ['lead view entrypoint', supportSources.permissionFacade, 'view: PlatformPermissionCode.LeadRead'],
  ['settings roles entrypoint', supportSources.permissionFacade, "futureWritePermission: PlatformPermissionCode.RoleWrite"],
  ['settings logs entrypoint', supportSources.permissionFacade, "futureReadPermission: PlatformPermissionCode.OperationLogRead"],
  ['settings configs null entrypoint', supportSources.permissionFacade, 'futureWritePermission: null'],
].forEach(([label, source, token]) => {
  if (!(source as string).includes(token as string)) {
    throw new Error(`${label} must keep RBAC consumption entrypoint: ${token}`);
  }
});

if (supportSources.permissionFacade.includes('allow_when_session_permissions_absent')) {
  throw new Error('Admin RBAC readiness must not retain allow-without-permissions policy.');
}

Object.entries(pageSources).forEach(([label, source]) => {
  [
    'session.permissions',
    'session.roles',
    'permissions.includes',
    'roleCode',
    'currentUserRole',
    'adminRole',
    'rawBackendError',
    'rawError',
  ].forEach((forbiddenToken) => {
    if (source.includes(forbiddenToken)) {
      throw new Error(`${label} must not inline old RBAC/session truth: ${forbiddenToken}`);
    }
  });
});

console.log('admin rbac consumption readiness guard passed');
