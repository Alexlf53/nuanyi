import { LEAD_POOL_RBAC_FORBIDDEN_ACTION_COPY } from '../leads/lead-pool-api';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();
const pageSourceFiles = {
  companyAuditPage: 'src/features/platform-pages/audit/audit-page.tsx',
  companyDetailPage: 'src/features/platform-pages/audit/company-detail-page.tsx',
  companyAuditTable: 'src/features/platform-pages/audit/company-audit-table.tsx',
  jobAuditPage: 'src/features/platform-pages/audit/job-audit-page.tsx',
  jobAuditTable: 'src/features/platform-pages/audit/job-audit-table.tsx',
  disabilityAuditPage: 'src/features/platform-pages/audit/disability-certification-audit-page.tsx',
  leadsPage: 'src/features/platform-pages/leads/leads-page.tsx',
  leadActionRenderer: 'src/features/platform-pages/leads/lead-pool-action-renderer.tsx',
  rolesPage: 'src/features/platform-pages/settings/roles-page.tsx',
  logsPage: 'src/features/platform-pages/settings/logs-page.tsx',
} as const;

const supportSourceFiles = {
  auditRbacSmoke: 'scripts/source-guards/admin-audit-rbac-smoke.typecheck.ts',
  settingsGuard: 'src/features/platform-pages/shared/admin-settings-permission-guard.typecheck.ts',
  leadRbacGuard: 'src/features/platform-pages/leads/lead-pool-rbac-readiness.typecheck.ts',
  leadPolicy: 'src/features/platform-pages/leads/lead-pool-policy.ts',
  permissionFacade: 'src/features/platform-pages/shared/admin-permission-facade.ts',
} as const;

const pageSources = Object.fromEntries(
  Object.entries(pageSourceFiles).map(([key, file]) => [key, readFileSync(join(projectRoot, file), 'utf8')]),
) as Record<keyof typeof pageSourceFiles, string>;

const auditAndLeadPageSources = {
  companyAuditPage: pageSources.companyAuditPage,
  companyDetailPage: pageSources.companyDetailPage,
  companyAuditTable: pageSources.companyAuditTable,
  jobAuditPage: pageSources.jobAuditPage,
  jobAuditTable: pageSources.jobAuditTable,
  disabilityAuditPage: pageSources.disabilityAuditPage,
  leadsPage: pageSources.leadsPage,
  leadActionRenderer: pageSources.leadActionRenderer,
} as const;

const pageRbacInternalSources = {
  ...auditAndLeadPageSources,
  logsPage: pageSources.logsPage,
} as const;

const supportSources = Object.fromEntries(
  Object.entries(supportSourceFiles).map(([key, file]) => [key, readFileSync(join(projectRoot, file), 'utf8')]),
) as Record<keyof typeof supportSourceFiles, string>;

// Keep this guard page-scoped: i18n/product copy may change, but page TSX must never expose backend/RBAC internals.
const rawErrorToastTokens = [
  'messageApi.error(error)',
  'messageApi.error(String(',
  'messageApi.error(error?.message',
  'messageApi.error((error',
  'messageApi.error(raw',
  'notification.error(error',
  'Modal.error({ content: error',
  'Modal.warning({ content: error',
] as const;

const pageRbacInternalTokens = [
  'AUTH_PERMISSION_DENIED',
  'statusCode',
  'error.status === 401',
  'error.status === 403',
  'status === 401',
  'status === 403',
  'diagnostics',
  'runtimeEnforced',
  'runtimeEnforcedCounts',
  'gapMatrix',
  'productionReady',
  '权限未配置',
  'raw backend',
  'rawBackendError',
  'rawError',
  'platform:',
  'permissionCode',
  'roleName',
  'adminRole',
  'currentUserRole',
  'session.permissions',
  'permissions.includes',
] as const;

const auditLeadScopedReadInternalTokens = [
  'scope',
  'scopedRead',
  'reviewerScope',
  'reviewerDataScope',
  'dataScope',
  'diagnostics',
  'productionReady',
  'runtimeEnforced',
  'gapMatrix',
  'internalRoleMap',
] as const;

if (LEAD_POOL_RBAC_FORBIDDEN_ACTION_COPY !== '暂无权限执行该操作，请联系管理员') {
  throw new Error('Lead action 403 copy must remain safe Chinese text.');
}

[
  ['company audit list page', pageSources.companyAuditPage, 'getReviewErrorMessage(error)'],
  ['company audit detail page', pageSources.companyDetailPage, 'getReviewErrorMessage(error)'],
  ['job audit page', pageSources.jobAuditPage, 'getReviewErrorMessage(error)'],
  [
    'disability certification audit page',
    pageSources.disabilityAuditPage,
    'getSafeDisabilityCertificationAuditErrorMessage(error',
  ],
  ['lead pool page', pageSources.leadsPage, 'getSafeLeadPoolActionErrorMessage(error)'],
].forEach(([label, source, requiredToken]) => {
  if (!(source as string).includes(requiredToken as string)) {
    throw new Error(`${label} write/review errors must use a safe Chinese error adapter: ${requiredToken}`);
  }
});

rawErrorToastTokens.forEach((forbiddenToken) => {
  Object.entries(pageSources).forEach(([label, source]) => {
    if (source.includes(forbiddenToken)) {
      throw new Error(`${label} must not show raw backend errors in toast/modal: ${forbiddenToken}`);
    }
  });
});

pageRbacInternalTokens.forEach((forbiddenToken) => {
  Object.entries(pageRbacInternalSources).forEach(([label, source]) => {
    if (source.includes(forbiddenToken)) {
      throw new Error(`${label} must not expose or inline RBAC internals in page TSX: ${forbiddenToken}`);
    }
  });
});

auditLeadScopedReadInternalTokens.forEach((forbiddenToken) => {
  Object.entries(auditAndLeadPageSources).forEach(([label, source]) => {
    if (source.includes(forbiddenToken)) {
      throw new Error(`${label} must not expose scoped read/data scope diagnostics in page copy or controls: ${forbiddenToken}`);
    }
  });
});

// Facade/policy/typecheck guard files are the allowed RBAC vocabulary boundary.
[
  ['audit RBAC smoke guard', supportSources.auditRbacSmoke, 'permissions\\.includes'],
  ['settings permission guard', supportSources.settingsGuard, 'permissions.includes('],
  ['lead RBAC guard', supportSources.leadRbacGuard, 'messageApi.error(getSafeLeadPoolActionErrorMessage(error))'],
  ['lead policy', supportSources.leadPolicy, 'LEAD_POOL_RBAC_FORBIDDEN_ACTION_COPY'],
  ['permission facade', supportSources.permissionFacade, 'PlatformPermissionCode.LeadAssign'],
].forEach(([label, source, requiredToken]) => {
  if (!(source as string).includes(requiredToken as string)) {
    throw new Error(`${label} must remain the allowed RBAC facade/policy/guard layer: ${requiredToken}`);
  }
});
