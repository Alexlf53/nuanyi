import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();

const pageSourceFiles = {
  companyAuditPage: 'src/features/platform-pages/audit/audit-page.tsx',
  companyAuditTable: 'src/features/platform-pages/audit/company-audit-table.tsx',
  jobAuditPage: 'src/features/platform-pages/audit/job-audit-page.tsx',
  jobAuditTable: 'src/features/platform-pages/audit/job-audit-table.tsx',
  disabilityAuditPage: 'src/features/platform-pages/audit/disability-certification-audit-page.tsx',
  leadsPage: 'src/features/platform-pages/leads/leads-page.tsx',
  leadActionRenderer: 'src/features/platform-pages/leads/lead-pool-action-renderer.tsx',
  rolesPage: 'src/features/platform-pages/settings/roles-page.tsx',
  logsPage: 'src/features/platform-pages/settings/logs-page.tsx',
  configsPage: 'src/features/platform-pages/settings/configs-page.tsx',
  riskPage: 'src/features/platform-pages/risk/risk-page.tsx',
} as const;

const supportSourceFiles = {
  permissionFacade: 'src/features/platform-pages/shared/admin-permission-facade.ts',
  rbacConsumptionGuard: 'src/features/platform-pages/shared/admin-rbac-consumption-readiness.typecheck.ts',
  rbacSafeCopyGuard: 'src/features/platform-pages/shared/admin-rbac-safe-copy.typecheck.ts',
  moduleStatusMatrixGuard: 'src/features/platform-pages/shared/admin-mvp-module-status-matrix.typecheck.ts',
  leadUowSmokeGuard: 'src/features/platform-pages/leads/lead-uow-smoke-audit-gap.typecheck.ts',
} as const;

const pageSources = Object.fromEntries(
  Object.entries(pageSourceFiles).map(([key, file]) => [key, readFileSync(join(projectRoot, file), 'utf8')]),
) as Record<keyof typeof pageSourceFiles, string>;

const supportSources = Object.fromEntries(
  Object.entries(supportSourceFiles).map(([key, file]) => [key, readFileSync(join(projectRoot, file), 'utf8')]),
) as Record<keyof typeof supportSourceFiles, string>;

const adminPermissionSourceSmokeMatrix = [
  {
    route: '/audit/company-onboarding',
    sourceBoundary: 'adapter/view model/facade',
    currentState: 'runtime audit flow; real permission source readiness only',
  },
  {
    route: '/audit/job-postings',
    sourceBoundary: 'adapter/view model/facade',
    currentState: 'runtime audit flow; real permission source readiness only',
  },
  {
    route: '/audit/disability-certifications',
    sourceBoundary: 'adapter/view model/facade',
    currentState: 'runtime audit flow; real permission source readiness only',
  },
  {
    route: '/leads',
    sourceBoundary: 'adapter/view model/facade',
    currentState: 'runtime lead write actions; real permission source readiness only',
  },
  {
    route: '/settings/roles',
    sourceBoundary: 'facade/readiness guard',
    currentState: 'readiness/guard; not real RBAC production capability',
  },
  {
    route: '/settings/logs',
    sourceBoundary: 'facade/readiness guard',
    currentState: 'page shell; not production audit log capability',
  },
  {
    route: '/settings/configs',
    sourceBoundary: 'facade/readiness guard',
    currentState: 'page shell; not production config center',
  },
  {
    route: '/risk',
    sourceBoundary: 'facade/readiness guard',
    currentState: 'page shell; not production risk review capability',
  },
] as const;

const requiredRoutes = [
  '/audit/company-onboarding',
  '/audit/job-postings',
  '/audit/disability-certifications',
  '/leads',
  '/settings/roles',
  '/settings/logs',
  '/settings/configs',
  '/risk',
] as const;

requiredRoutes.forEach((route) => {
  if (!adminPermissionSourceSmokeMatrix.some((item) => item.route === route)) {
    throw new Error(`Admin permission source smoke matrix is missing route: ${route}`);
  }
});

adminPermissionSourceSmokeMatrix.forEach((item) => {
  if (!item.sourceBoundary.includes('facade')) {
    throw new Error(`Admin permission source must keep facade boundary for route: ${item.route}`);
  }
});

const strictPermissionSourceTokens = [
  'diagnostics',
  'runtimeEnforced',
  'runtimeEnforcedCounts',
  'productionReady',
  'gapMatrix',
  'internalRoleMap',
  'session.permissions',
  'session.roles',
  'session.dataScope',
  'permissions.includes',
  'permissionCode',
  'PermissionCode',
  'PlatformPermissionCode',
  'availableActions',
  'disabledReason',
  'reviewerScope',
  'reviewerDataScope',
] as const;

Object.entries(pageSources).forEach(([label, source]) => {
  strictPermissionSourceTokens.forEach((forbiddenToken) => {
    if (source.includes(forbiddenToken)) {
      throw new Error(`${label} must not consume real permission source/readiness internals in page TSX: ${forbiddenToken}`);
    }
  });
});

const pageControlPatterns = [
  /statusCode\s*[!=]==?\s*40[13]/u,
  /error\.status\s*[!=]==?\s*40[13]/u,
  /role\s*[!=]==/u,
  /roleName\s*[!=]==/u,
  /adminRole\s*[!=]==/u,
  /currentUserRole/u,
] as const;

Object.entries(pageSources).forEach(([label, source]) => {
  pageControlPatterns.forEach((pattern) => {
    if (pattern.test(source)) {
      throw new Error(`${label} must not derive page controls from roles/status codes before permission source contract lands: ${pattern}`);
    }
  });
});

const misleadingPermissionSourceCopies = [
  '生产 RBAC 已完成',
  '生产RBAC已完成',
  '权限已全量启用',
  '权限全量启用',
  '真实权限源已接完',
  '真实权限源已完成',
  'RBAC 全量完成',
  'RBAC全量完成',
  '生产权限已完成',
  '权限生产闭环',
] as const;

Object.entries(pageSources).forEach(([label, source]) => {
  misleadingPermissionSourceCopies.forEach((forbiddenCopy) => {
    if (source.includes(forbiddenCopy)) {
      throw new Error(`${label} must not overstate real permission source readiness: ${forbiddenCopy}`);
    }
  });
});

[
  ['settings logs page', pageSources.logsPage, '操作日志只做展示'],
  ['settings logs page', pageSources.logsPage, '不能反向驱动业务状态'],
  ['settings configs page', pageSources.configsPage, '配置项和启用状态仅为 UI mock'],
  ['risk page', pageSources.riskPage, '暂不代表真实风险复核数据'],
  ['risk page', pageSources.riskPage, '正式风险结论、等级和状态枚举必须走公共底座/API'],
].forEach(([label, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`${label} must keep non-production shell boundary copy: ${requiredToken}`);
  }
});

[
  'permissions?: readonly PlatformPermissionCode[]',
  'roles?: readonly string[]',
  'dataScope?: string | null',
  'hasPlatformPermission',
  'canUseAuditReviewPermission',
  'canUseLeadActionPermission',
  'ADMIN_SETTINGS_PERMISSION_ENTRYPOINTS',
].forEach((requiredToken) => {
  if (!supportSources.permissionFacade.includes(requiredToken)) {
    throw new Error(`Admin permission facade must remain the permission source consumption boundary: ${requiredToken}`);
  }
});

[
  'availableActions',
  'disabledReason',
  'diagnostics',
  'gapMatrix',
  'productionReady',
].forEach((requiredGuardToken) => {
  if (
    !supportSources.rbacConsumptionGuard.includes(requiredGuardToken) &&
    !supportSources.rbacSafeCopyGuard.includes(requiredGuardToken) &&
    !supportSources.moduleStatusMatrixGuard.includes(requiredGuardToken)
  ) {
    throw new Error(`Existing RBAC/module guards must keep permission source boundary token: ${requiredGuardToken}`);
  }
});

[
  '页面壳/占位',
  '不代表生产配置中心',
  '暂不代表真实风险复核数据',
  '操作日志页只做展示骨架',
].forEach((requiredMatrixToken) => {
  if (!supportSources.moduleStatusMatrixGuard.includes(requiredMatrixToken)) {
    throw new Error(`Module status matrix must keep settings/risk non-production boundary: ${requiredMatrixToken}`);
  }
});

[
  'operationLogs',
  '等待真实 API 返回操作日志',
  '不等于真实审计日志生产闭环',
].forEach((requiredLeadAuditGapToken) => {
  if (!supportSources.leadUowSmokeGuard.includes(requiredLeadAuditGapToken)) {
    throw new Error(`Lead smoke guard must keep audit/log gap boundary: ${requiredLeadAuditGapToken}`);
  }
});
