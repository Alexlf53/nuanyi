import { PlatformPermissionCode } from '@nuanyi/shared-kernel';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { adminMenuRouteItems, adminRouteMeta } from '../../admin-shell';

const projectRoot = process.cwd();

const sourceFiles = {
  adminShell: 'src/features/admin-shell.tsx',
  dashboardRoute: 'src/app/dashboard/page.tsx',
  companyAuditRoute: 'src/app/audit/company-onboarding/page.tsx',
  jobAuditRoute: 'src/app/audit/job-postings/page.tsx',
  disabilityAuditRoute: 'src/app/audit/disability-certifications/page.tsx',
  leadsRoute: 'src/app/leads/page.tsx',
  settingsRolesRoute: 'src/app/settings/roles/page.tsx',
  settingsLogsRoute: 'src/app/settings/logs/page.tsx',
  settingsConfigsRoute: 'src/app/settings/configs/page.tsx',
  dashboardPage: 'src/features/platform-pages/dashboard/dashboard-page.tsx',
  rolesPage: 'src/features/platform-pages/settings/roles-page.tsx',
  logsPage: 'src/features/platform-pages/settings/logs-page.tsx',
  configsPage: 'src/features/platform-pages/settings/configs-page.tsx',
  companyAuditPage: 'src/features/platform-pages/audit/audit-page.tsx',
  companyAuditTable: 'src/features/platform-pages/audit/company-audit-table.tsx',
  jobAuditPage: 'src/features/platform-pages/audit/job-audit-page.tsx',
  jobAuditTable: 'src/features/platform-pages/audit/job-audit-table.tsx',
  disabilityAuditPage: 'src/features/platform-pages/audit/disability-certification-audit-page.tsx',
  leadsPage: 'src/features/platform-pages/leads/leads-page.tsx',
} as const;

const sources = Object.fromEntries(
  Object.entries(sourceFiles).map(([key, file]) => [key, readFileSync(join(projectRoot, file), 'utf8')]),
) as Record<keyof typeof sourceFiles, string>;

if (PlatformPermissionCode.AuditRead !== 'platform:audit:read') {
  throw new Error('Admin RBAC menu readiness must use existing shared-kernel platform permission codes.');
}

[
  'export const adminRouteMatrix',
  'adminMenuRouteItems',
  'menu: { section:',
  'const primaryMenuItems = adminMenuRouteItems',
  'const auditMenuItems = adminMenuRouteItems',
  'const leadMenuItems = adminMenuRouteItems',
  'const settingsMenuItems = adminMenuRouteItems',
].forEach((requiredToken) => {
  if (!sources.adminShell.includes(requiredToken)) {
    throw new Error(`Admin menu permission readiness must keep route-matrix/menu single source: ${requiredToken}`);
  }
});

[
  '/dashboard',
  '/audit/company-onboarding',
  '/audit/job-postings',
  '/audit/disability-certifications',
  '/leads',
  '/settings/roles',
  '/settings/logs',
  '/settings/configs',
].forEach((route) => {
  if (!adminRouteMeta[route as keyof typeof adminRouteMeta]) {
    throw new Error(`Admin smoke route is missing route meta: ${route}`);
  }

  if (!adminMenuRouteItems.some((item) => item.path === route)) {
    throw new Error(`Admin smoke route is missing menu entry: ${route}`);
  }
});

[
  ['dashboard route', sources.dashboardRoute, 'DashboardPage'],
  ['company audit route', sources.companyAuditRoute, 'AuditPage'],
  ['job audit route', sources.jobAuditRoute, 'JobAuditPage'],
  ['disability audit route', sources.disabilityAuditRoute, 'DisabilityCertificationAuditPage'],
  ['leads route', sources.leadsRoute, 'LeadsPage'],
  ['settings roles route', sources.settingsRolesRoute, 'RolesPage'],
  ['settings logs route', sources.settingsLogsRoute, 'LogsPage'],
  ['settings configs route', sources.settingsConfigsRoute, 'ConfigsPage'],
].forEach(([label, source, pageToken]) => {
  if (!source.includes('AdminShell') || !source.includes(pageToken)) {
    throw new Error(`${label} must stay covered by AdminShell and its page component for platform smoke.`);
  }
});

[
  ['roles page', sources.rolesPage],
  ['logs page', sources.logsPage],
  ['configs page', sources.configsPage],
].forEach(([label, source]) => {
  if (!source.includes('FilterCard')) {
    throw new Error(`${label} must keep shared settings search/filter shell before RBAC adoption.`);
  }

  if (!source.includes('AdminTableActionRow') || !source.includes('AdminTableActionButton')) {
    throw new Error(`${label} must keep shared settings action shell before RBAC adoption.`);
  }

  if (!source.includes('locale={{ emptyText:')) {
    throw new Error(`${label} must keep a Chinese empty state for acceptance smoke.`);
  }
});

[
  ['roles page', sources.rolesPage, '真实权限码、角色预设和数据范围不得在页面内新增'],
  ['roles page', sources.rolesPage, '正式权限码应走公共底座，不在页面新增'],
  ['logs page', sources.logsPage, '操作日志只做展示'],
  ['logs page', sources.logsPage, '不能反向驱动业务状态'],
  ['configs page', sources.configsPage, '正式系统配置契约后续应由公共底座/API 承接'],
].forEach(([label, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`${label} must keep RBAC/settings boundary copy: ${requiredToken}`);
  }
});

const guardedActionSources = {
  adminShell: sources.adminShell,
  dashboardPage: sources.dashboardPage,
  rolesPage: sources.rolesPage,
  logsPage: sources.logsPage,
  configsPage: sources.configsPage,
  companyAuditPage: sources.companyAuditPage,
  companyAuditTable: sources.companyAuditTable,
  jobAuditPage: sources.jobAuditPage,
  jobAuditTable: sources.jobAuditTable,
  disabilityAuditPage: sources.disabilityAuditPage,
  leadsPage: sources.leadsPage,
} as const;

[
  /role\s*[!=]==/u,
  /roleName\s*[!=]==/u,
  /adminRole\s*[!=]==/u,
  /accountName\s*[!=]==/u,
  /currentRole/u,
  /currentUserRole/u,
  /hasPermission\s*\(/u,
  /permissions\.includes/u,
  /permissionCode/u,
  /PermissionCode/u,
].forEach((forbiddenPattern) => {
  Object.entries(guardedActionSources).forEach(([key, source]) => {
    if (forbiddenPattern.test(source)) {
      throw new Error(`${key} must not hard-code role/account/permission checks in page code before RBAC wiring: ${forbiddenPattern}`);
    }
  });
});

