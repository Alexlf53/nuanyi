import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();

const pageSourceFiles = {
  companyAuditPage: 'src/features/platform-pages/audit/audit-page.tsx',
  companyAuditTable: 'src/features/platform-pages/audit/company-audit-table.tsx',
  companyDetailPage: 'src/features/platform-pages/audit/company-detail-page.tsx',
  companyDetailDrawer: 'src/features/platform-pages/audit/company-detail-drawer.tsx',
  jobAuditPage: 'src/features/platform-pages/audit/job-audit-page.tsx',
  jobAuditTable: 'src/features/platform-pages/audit/job-audit-table.tsx',
  disabilityAuditPage: 'src/features/platform-pages/audit/disability-certification-audit-page.tsx',
  leadsPage: 'src/features/platform-pages/leads/leads-page.tsx',
  leadActionRenderer: 'src/features/platform-pages/leads/lead-pool-action-renderer.tsx',
  leadDetailPanel: 'src/features/platform-pages/leads/lead-pool-detail-panel.tsx',
  settingsLogsPage: 'src/features/platform-pages/settings/logs-page.tsx',
  settingsConfigsPage: 'src/features/platform-pages/settings/configs-page.tsx',
  riskPage: 'src/features/platform-pages/risk/risk-page.tsx',
} as const;

const supportSourceFiles = {
  permissionFacade: 'src/features/platform-pages/shared/admin-permission-facade.ts',
  auditRbacSmokeGuard: 'scripts/source-guards/admin-audit-rbac-smoke.typecheck.ts',
  productionReadinessGuard: 'scripts/source-guards/admin-rbac-production-readiness-pack.typecheck.ts',
  moduleStatusMatrixGuard: 'scripts/source-guards/admin-mvp-module-status-matrix.typecheck.ts',
  rbacConsumptionGuard: 'src/features/platform-pages/shared/admin-rbac-consumption-readiness.typecheck.ts',
  materialPreview: 'src/features/platform-pages/shared/admin-safe-material-preview.tsx',
  companyPolicy: 'src/features/platform-pages/audit/audit.model.tsx',
  jobPolicy: 'src/features/platform-pages/audit/job-audit-api.ts',
  disabilityPolicy: 'src/features/platform-pages/audit/disability-certification-audit-policy.ts',
  disabilityApi: 'src/features/platform-pages/audit/disability-certification-audit-api.ts',
  leadActionApi: 'src/features/platform-pages/leads/lead-pool-action-api.ts',
  leadPolicy: 'src/features/platform-pages/leads/lead-pool-policy.ts',
  leadUowGuard: 'src/features/platform-pages/leads/lead-uow-consumption-readiness.typecheck.ts',
  leadSmokeAuditGuard: 'src/features/platform-pages/leads/lead-uow-smoke-audit-gap.typecheck.ts',
} as const;

const pageSources = Object.fromEntries(
  Object.entries(pageSourceFiles).map(([key, file]) => [key, readFileSync(join(projectRoot, file), 'utf8')]),
) as Record<keyof typeof pageSourceFiles, string>;

const supportSources = Object.fromEntries(
  Object.entries(supportSourceFiles).map(([key, file]) => [key, readFileSync(join(projectRoot, file), 'utf8')]),
) as Record<keyof typeof supportSourceFiles, string>;

const adminActionDataScopeSmokeMatrix = [
  {
    route: '/audit/company-onboarding',
    actionBoundary: 'canApproveCompany/canRejectCompany + safeMessage',
    futureApiFields: ['availableActions', 'disabledReason', 'dataScope', 'reviewerScope', 'policySource', 'preflight'],
  },
  {
    route: '/audit/job-postings',
    actionBoundary: 'canApproveJob/canRejectJob + safeMessage',
    futureApiFields: ['availableActions', 'disabledReason', 'dataScope', 'reviewerScope', 'policySource', 'preflight'],
  },
  {
    route: '/audit/disability-certifications',
    actionBoundary: 'getDisabilityCertificationReviewActionState + safeMessage + controlled material route',
    futureApiFields: ['availableActions', 'disabledReason', 'dataScope', 'reviewerScope', 'policySource', 'preflight'],
  },
  {
    route: '/leads',
    actionBoundary: 'action result + action matrix + refresh result + safeMessage',
    futureApiFields: ['availableActions', 'disabledReason', 'dataScope', 'policySource', 'permissionSource', 'preflight'],
  },
  {
    route: '/settings/logs',
    actionBoundary: 'page shell/readiness only',
    futureApiFields: ['auditLogSource', 'dataScope', 'policySource'],
  },
  {
    route: '/settings/configs',
    actionBoundary: 'page shell/readiness only',
    futureApiFields: ['configSource', 'policySource'],
  },
  {
    route: '/risk',
    actionBoundary: 'page shell/readiness only',
    futureApiFields: ['riskSource', 'reviewerScope', 'policySource'],
  },
] as const;

[
  '/audit/company-onboarding',
  '/audit/job-postings',
  '/audit/disability-certifications',
  '/leads',
  '/settings/logs',
  '/settings/configs',
  '/risk',
].forEach((route) => {
  if (!adminActionDataScopeSmokeMatrix.some((item) => item.route === route)) {
    throw new Error(`Admin action/dataScope smoke matrix is missing route: ${route}`);
  }
});

const auditPageSources = {
  companyAuditPage: pageSources.companyAuditPage,
  companyAuditTable: pageSources.companyAuditTable,
  companyDetailPage: pageSources.companyDetailPage,
  companyDetailDrawer: pageSources.companyDetailDrawer,
  jobAuditPage: pageSources.jobAuditPage,
  jobAuditTable: pageSources.jobAuditTable,
  disabilityAuditPage: pageSources.disabilityAuditPage,
} as const;

const actionDataScopeForbiddenTokens = [
  'availableActions',
  'disabledReason',
  'dataScope',
  'reviewerScope',
  'reviewerDataScope',
  'policySource',
  'permissionSource',
  'realPermissionSource',
  'preflight',
  'diagnostics',
  'runtimeEnforced',
  'productionReady',
  'statusCode',
  'raw backend',
  'rawBackendError',
  'permissions.includes',
  'session.permissions',
  'session.roles',
] as const;

Object.entries(auditPageSources).forEach(([label, source]) => {
  actionDataScopeForbiddenTokens.forEach((forbiddenToken) => {
    if (source.includes(forbiddenToken)) {
      throw new Error(`${label} must consume action/dataScope fields through adapter/view model/facade only: ${forbiddenToken}`);
    }
  });
});

[
  ['company audit table', pageSources.companyAuditTable, 'canApproveCompany(record.status)'],
  ['company audit table', pageSources.companyAuditTable, 'canRejectCompany(record.status)'],
  ['company detail page', pageSources.companyDetailPage, 'getReviewErrorMessage(error)'],
  ['company detail drawer', pageSources.companyDetailDrawer, 'disabled: !canApproveCompany(company.status)'],
  ['job audit table', pageSources.jobAuditTable, 'canApproveJob(record.auditStatus)'],
  ['job audit table', pageSources.jobAuditTable, 'canRejectJob(record.auditStatus)'],
  ['job audit page', pageSources.jobAuditPage, 'getReviewErrorMessage(error)'],
  ['job detail drawer', pageSources.jobAuditPage, 'disabled: Boolean(reviewingJobAuditTaskId) || !canApproveJob(detail.auditStatus)'],
  ['disability audit page', pageSources.disabilityAuditPage, 'getDisabilityCertificationReviewActionState(row, reviewingCertificationId)'],
  ['disability audit page', pageSources.disabilityAuditPage, 'getSafeDisabilityCertificationAuditErrorMessage(error'],
  ['disability audit page', pageSources.disabilityAuditPage, 'disabilityCertificationAuditApi.logDetail'],
  ['disability material preview', supportSources.materialPreview, 'buildAdminMaterialAccessHref('],
  ['disability material preview', supportSources.materialPreview, '/api/admin/materials/'],
].forEach(([label, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`${label} must keep stable action/material/log view model boundary: ${requiredToken}`);
  }
});

[
  ['company policy', supportSources.companyPolicy, 'canUseAuditReviewPermission(session)'],
  ['company policy', supportSources.companyPolicy, 'canApproveCompany('],
  ['company policy', supportSources.companyPolicy, 'canRejectCompany('],
  ['job policy', supportSources.jobPolicy, 'canUseAuditReviewPermission(session)'],
  ['job policy', supportSources.jobPolicy, 'canApproveJob('],
  ['job policy', supportSources.jobPolicy, 'canRejectJob('],
  ['disability policy', supportSources.disabilityPolicy, 'getDisabilityCertificationReviewActionState('],
  ['disability policy', supportSources.disabilityPolicy, 'canUseAuditReviewPermission(session)'],
  ['permission facade', supportSources.permissionFacade, 'canUseAuditReviewPermission'],
].forEach(([label, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`${label} must remain the audit action/dataScope facade boundary: ${requiredToken}`);
  }
});

[
  pageSources.leadsPage,
  pageSources.leadActionRenderer,
].forEach((source) => {
  [
    'diagnostics',
    'policySource',
    'permissionSource',
    'dataScope',
    'roles.includes',
    'permissions.includes',
    'runtimeEnforced',
    'productionReady',
    'statusCode',
    'raw backend',
    'rawBackendError',
  ].forEach((forbiddenToken) => {
    if (source.includes(forbiddenToken)) {
      throw new Error(`Lead action/dataScope pages must not consume raw RBAC/backend fields: ${forbiddenToken}`);
    }
  });
});

[
  ['lead assign action', pageSources.leadsPage, 'leadPoolApi.assign'],
  ['lead follow action', pageSources.leadsPage, 'leadPoolApi.followup'],
  ['lead complete action', pageSources.leadsPage, 'leadPoolApi.complete'],
  ['lead action refresh', pageSources.leadsPage, 'await refreshAfterAction(updatedLead)'],
  ['lead list refresh', pageSources.leadsPage, 'await loadRows(submittedQuery)'],
  ['lead detail refresh', pageSources.leadsPage, 'await refreshDetail(updatedLead.leadId)'],
  ['lead safe action error', pageSources.leadsPage, 'messageApi.error(getSafeLeadPoolActionErrorMessage(error))'],
  ['lead safe read error', pageSources.leadsPage, "getSafeLeadPoolReadErrorMessage(error, '详情刷新失败，请稍后重试')"],
  ['lead action renderer', pageSources.leadActionRenderer, 'canUseLeadActionPermission(action, permissionSession)'],
  ['lead detail follow records', pageSources.leadDetailPanel, '跟进记录占位'],
  ['lead detail operation logs', pageSources.leadDetailPanel, '操作日志占位'],
  ['lead detail operation logs empty', pageSources.leadDetailPanel, '等待真实 API 返回操作日志'],
].forEach(([label, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`${label} must keep lead action/dataScope smoke boundary: ${requiredToken}`);
  }
});

[
  ['lead action adapter', supportSources.leadActionApi, 'return mapApplicationLeadForDisplay(assertApplicationLeadDetail(data));'],
  ['lead safe action copy', supportSources.leadPolicy, 'getSafeLeadPoolActionErrorMessage'],
  ['lead uow guard', supportSources.leadUowGuard, 'Lead page must not derive UOW UI from diagnostics/RBAC/raw backend details'],
  ['lead smoke audit guard', supportSources.leadSmokeAuditGuard, '操作日志占位'],
].forEach(([label, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`${label} must keep lead action/dataScope adapter or audit gap boundary: ${requiredToken}`);
  }
});

[
  '生产 RBAC 已完成',
  '权限已全量启用',
  '生产审计日志已完成',
  '审计日志生产闭环',
  '生产配置中心已完成',
  '风控闭环已完成',
  '风控生产闭环',
  '生产能力已完成',
].forEach((forbiddenCopy) => {
  [
    ['settings logs page', pageSources.settingsLogsPage],
    ['settings configs page', pageSources.settingsConfigsPage],
    ['risk page', pageSources.riskPage],
  ].forEach(([label, source]) => {
    if (source.includes(forbiddenCopy)) {
      throw new Error(`${label} must not overstate settings/risk production capability: ${forbiddenCopy}`);
    }
  });
});

[
  ['settings logs page', pageSources.settingsLogsPage, '操作日志只做展示'],
  ['settings logs page', pageSources.settingsLogsPage, '不能反向驱动业务状态'],
  ['settings configs page', pageSources.settingsConfigsPage, '配置项和启用状态仅为 UI mock'],
].forEach(([label, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`${label} must keep settings/logs/configs/risk readiness copy: ${requiredToken}`);
  }
});

['风控能力后续接入', '风险提醒'].forEach((forbiddenToken) => {
  if (pageSources.riskPage.includes(forbiddenToken)) {
    throw new Error(`risk page must not retain static acceptance copy: ${forbiddenToken}`);
  }
});

[
  'availableActions',
  'disabledReason',
  'dataScope',
  'reviewerScope',
  'policySource',
  'diagnostics',
  '操作日志页只做展示骨架',
  '不代表生产配置中心',
  '暂不代表真实风险复核数据',
].forEach((requiredGuardToken) => {
  const guardText = [
    supportSources.auditRbacSmokeGuard,
    supportSources.productionReadinessGuard,
    supportSources.rbacConsumptionGuard,
    supportSources.moduleStatusMatrixGuard,
  ].join('\n');

  if (!guardText.includes(requiredGuardToken) && !JSON.stringify(adminActionDataScopeSmokeMatrix).includes(requiredGuardToken)) {
    throw new Error(`Existing guard family must retain action/dataScope smoke boundary token: ${requiredGuardToken}`);
  }
});
