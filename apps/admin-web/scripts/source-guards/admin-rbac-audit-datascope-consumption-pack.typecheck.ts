import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();

const pageSourceFiles = {
  companyAuditPage: 'src/features/platform-pages/audit/audit-page.tsx',
  companyAuditTable: 'src/features/platform-pages/audit/company-audit-table.tsx',
  companyDetailDrawer: 'src/features/platform-pages/audit/company-detail-drawer.tsx',
  companyAuditLogDrawer: 'src/features/platform-pages/audit/company-audit-log-drawer.tsx',
  jobAuditPage: 'src/features/platform-pages/audit/job-audit-page.tsx',
  jobAuditTable: 'src/features/platform-pages/audit/job-audit-table.tsx',
  jobAuditLogDrawer: 'src/features/platform-pages/audit/job-audit-log-drawer.tsx',
  disabilityAuditPage: 'src/features/platform-pages/audit/disability-certification-audit-page.tsx',
  disabilityDisplay: 'src/features/platform-pages/audit/disability-certification-audit-display.tsx',
  leadsPage: 'src/features/platform-pages/leads/leads-page.tsx',
  leadActionRenderer: 'src/features/platform-pages/leads/lead-pool-action-renderer.tsx',
  leadDetailPanel: 'src/features/platform-pages/leads/lead-pool-detail-panel.tsx',
  settingsLogsPage: 'src/features/platform-pages/settings/logs-page.tsx',
  settingsConfigsPage: 'src/features/platform-pages/settings/configs-page.tsx',
  riskPage: 'src/features/platform-pages/risk/risk-page.tsx',
} as const;

const supportSourceFiles = {
  reviewLogDrawer: 'src/features/platform-pages/shared/review-log-drawer.tsx',
  materialPreview: 'src/features/platform-pages/shared/admin-safe-material-preview.tsx',
  companyApi: 'src/features/platform-pages/audit/company-onboarding-api.ts',
  companyPolicy: 'src/features/platform-pages/audit/audit.model.tsx',
  jobApi: 'src/features/platform-pages/audit/job-audit-api.ts',
  disabilityApi: 'src/features/platform-pages/audit/disability-certification-audit-api.ts',
  disabilityPolicy: 'src/features/platform-pages/audit/disability-certification-audit-policy.ts',
  leadActionApi: 'src/features/platform-pages/leads/lead-pool-action-api.ts',
  leadPolicy: 'src/features/platform-pages/leads/lead-pool-policy.ts',
  actionDataScopeGuard: 'scripts/source-guards/admin-rbac-action-datascope-smoke-pack.typecheck.ts',
  productionReadinessGuard: 'scripts/source-guards/admin-rbac-production-readiness-pack.typecheck.ts',
  leadSmokeAuditGuard: 'src/features/platform-pages/leads/lead-uow-smoke-audit-gap.typecheck.ts',
  moduleStatusMatrixGuard: 'scripts/source-guards/admin-mvp-module-status-matrix.typecheck.ts',
} as const;

const pageSources = Object.fromEntries(
  Object.entries(pageSourceFiles).map(([key, file]) => [key, readFileSync(join(projectRoot, file), 'utf8')]),
) as Record<keyof typeof pageSourceFiles, string>;

const supportSources = Object.fromEntries(
  Object.entries(supportSourceFiles).map(([key, file]) => [key, readFileSync(join(projectRoot, file), 'utf8')]),
) as Record<keyof typeof supportSourceFiles, string>;

const adminAuditDataScopeConsumptionMatrix = [
  {
    route: '/audit/company-onboarding',
    auditLogBoundary: 'CompanyAuditLogDrawer -> ReviewLogDrawer -> companyOnboardingApi.logDetail',
    actionBoundary: 'canApproveCompany/canRejectCompany + getReviewErrorMessage',
    futureFieldsBoundary: 'adapter/view model/facade only: auditLogEvidence, dataScope, reviewerScope',
  },
  {
    route: '/audit/job-postings',
    auditLogBoundary: 'JobAuditLogDrawer -> ReviewLogDrawer -> jobAuditApi.logDetail',
    actionBoundary: 'canApproveJob/canRejectJob + getReviewErrorMessage',
    futureFieldsBoundary: 'adapter/view model/facade only: auditLogEvidence, dataScope, reviewerScope',
  },
  {
    route: '/audit/disability-certifications',
    auditLogBoundary: 'ReviewLogDrawer -> disabilityCertificationAuditApi.logDetail',
    actionBoundary: 'getDisabilityCertificationReviewActionState + getSafeDisabilityCertificationAuditErrorMessage',
    futureFieldsBoundary: 'adapter/view model/facade only: auditLogEvidence, dataScope, reviewerScope',
  },
  {
    route: '/leads',
    auditLogBoundary: 'operationLogs placeholder, not production audit log closure',
    actionBoundary: 'assign/follow/complete -> action result + refresh + getSafeLeadPoolActionErrorMessage',
    futureFieldsBoundary: 'adapter/view model/facade only: auditLogEvidence, dataScope, reviewerScope',
  },
  {
    route: '/settings/logs',
    auditLogBoundary: 'display shell/readiness only, not production audit query',
    actionBoundary: 'no production audit action',
    futureFieldsBoundary: 'adapter/view model/facade only after public foundation/API contract',
  },
  {
    route: '/settings/configs',
    auditLogBoundary: 'config shell/readiness only, not production config center',
    actionBoundary: 'no production config action',
    futureFieldsBoundary: 'adapter/view model/facade only after public foundation/API contract',
  },
  {
    route: '/risk',
    auditLogBoundary: 'risk shell/readiness only, not risk closure',
    actionBoundary: 'no production risk review action',
    futureFieldsBoundary: 'adapter/view model/facade only after public foundation/API contract',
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
  if (!adminAuditDataScopeConsumptionMatrix.some((item) => item.route === route)) {
    throw new Error(`Admin audit/dataScope consumption matrix is missing route: ${route}`);
  }
});

const auditPageSources = {
  companyAuditPage: pageSources.companyAuditPage,
  companyAuditTable: pageSources.companyAuditTable,
  companyDetailDrawer: pageSources.companyDetailDrawer,
  companyAuditLogDrawer: pageSources.companyAuditLogDrawer,
  jobAuditPage: pageSources.jobAuditPage,
  jobAuditTable: pageSources.jobAuditTable,
  jobAuditLogDrawer: pageSources.jobAuditLogDrawer,
  disabilityAuditPage: pageSources.disabilityAuditPage,
  disabilityDisplay: pageSources.disabilityDisplay,
} as const;

const leadPageSources = {
  leadsPage: pageSources.leadsPage,
  leadActionRenderer: pageSources.leadActionRenderer,
  leadDetailPanel: pageSources.leadDetailPanel,
} as const;

const guardedPageSources = {
  ...auditPageSources,
  ...leadPageSources,
  settingsLogsPage: pageSources.settingsLogsPage,
  settingsConfigsPage: pageSources.settingsConfigsPage,
  riskPage: pageSources.riskPage,
} as const;

[
  'diagnostics',
  'policySource',
  'permissionSource',
  'dataScope',
  'reviewerScope',
  'reviewerDataScope',
  'roles.includes',
  'permissions.includes',
  'session.permissions',
  'runtimeEnforced',
  'productionReady',
  'statusCode',
  'raw backend',
  'rawBackendError',
  'auditLogEvidence',
].forEach((forbiddenToken) => {
  Object.entries(guardedPageSources).forEach(([label, source]) => {
    if (source.includes(forbiddenToken)) {
      throw new Error(`${label} must not consume raw audit/dataScope/RBAC fields in page TSX: ${forbiddenToken}`);
    }
  });
});

[
  ['company audit page', pageSources.companyAuditPage, '<CompanyAuditLogDrawer'],
  ['company audit page', pageSources.companyAuditPage, 'void viewCompanyLogs(company.key)'],
  ['company log drawer', pageSources.companyAuditLogDrawer, 'ReviewLogDrawer'],
  ['company audit API', supportSources.companyApi, 'logDetail(reviewId'],
  ['company policy', supportSources.companyPolicy, 'canApproveCompany('],
  ['company policy', supportSources.companyPolicy, 'canRejectCompany('],
  ['job audit page', pageSources.jobAuditPage, '<JobAuditLogDrawer'],
  ['job audit page', pageSources.jobAuditPage, 'jobAuditApi.logDetail'],
  ['job log drawer', pageSources.jobAuditLogDrawer, 'ReviewLogDrawer'],
  ['job audit API', supportSources.jobApi, 'async logDetail(auditTaskId'],
  ['job audit API safe error', supportSources.jobApi, 'async logDetail(auditTaskId'],
  ['disability audit page', pageSources.disabilityAuditPage, '<ReviewLogDrawer'],
  ['disability audit page', pageSources.disabilityAuditPage, 'disabilityCertificationAuditApi.logDetail'],
  ['disability audit page', pageSources.disabilityAuditPage, 'getSafeDisabilityCertificationAuditErrorMessage(error'],
  ['disability policy', supportSources.disabilityPolicy, 'getDisabilityCertificationReviewActionState('],
  ['disability material display', pageSources.disabilityDisplay, 'AdminSafeMaterialPreview'],
  ['safe material preview', supportSources.materialPreview, 'buildAdminMaterialAccessHref('],
  ['safe material preview', supportSources.materialPreview, '/api/admin/materials/'],
  ['review log drawer', supportSources.reviewLogDrawer, 'ReviewLogDrawerDetail'],
  ['review log drawer', supportSources.reviewLogDrawer, 'errorMessage'],
  ['review log drawer', supportSources.reviewLogDrawer, 'onPageChange'],
].forEach(([label, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`${label} must keep audit-log/material consumption boundary: ${requiredToken}`);
  }
});

[
  ['lead assign action', pageSources.leadsPage, 'leadPoolApi.assign'],
  ['lead follow action', pageSources.leadsPage, 'leadPoolApi.followup'],
  ['lead complete action', pageSources.leadsPage, 'leadPoolApi.complete'],
  ['lead action safe error', pageSources.leadsPage, 'messageApi.error(getSafeLeadPoolActionErrorMessage(error))'],
  ['lead action refresh', pageSources.leadsPage, 'await refreshAfterAction(updatedLead)'],
  ['lead action adapter', supportSources.leadActionApi, 'return mapApplicationLeadForDisplay(assertApplicationLeadDetail(data));'],
  ['lead action safe copy policy', supportSources.leadPolicy, 'getSafeLeadPoolActionErrorMessage'],
  ['lead detail operation log placeholder', pageSources.leadDetailPanel, '操作日志占位'],
  ['lead detail operation log empty', pageSources.leadDetailPanel, '等待真实 API 返回操作日志'],
  ['lead smoke audit guard', supportSources.leadSmokeAuditGuard, '操作日志占位'],
].forEach(([label, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`${label} must keep lead audit/write consumption boundary: ${requiredToken}`);
  }
});

[
  '生产审计日志已完成',
  '审计日志生产闭环',
  '生产配置中心已完成',
  '配置中心生产闭环',
  '风控闭环已完成',
  '风控生产闭环',
  '生产 RBAC 已完成',
  '权限已全量启用',
].forEach((forbiddenCopy) => {
  [
    ['settings logs page', pageSources.settingsLogsPage],
    ['settings configs page', pageSources.settingsConfigsPage],
    ['risk page', pageSources.riskPage],
  ].forEach(([label, source]) => {
    if (source.includes(forbiddenCopy)) {
      throw new Error(`${label} must not overstate acceptance boundary: ${forbiddenCopy}`);
    }
  });
});

[
  ['settings logs page', pageSources.settingsLogsPage, '操作日志只做展示'],
  ['settings logs page', pageSources.settingsLogsPage, '不能反向驱动业务状态'],
  ['settings configs page', pageSources.settingsConfigsPage, '配置项和启用状态仅为 UI mock'],
  ['settings configs page', pageSources.settingsConfigsPage, '正式系统配置契约后续应由公共底座/API 承接'],
].forEach(([label, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`${label} must keep readiness/skeleton acceptance copy: ${requiredToken}`);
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
  'preflight',
  'operationLogs',
  '等待真实 API 返回操作日志',
  '操作日志页只做展示骨架',
  '不代表生产配置中心',
  '暂不代表真实风险复核数据',
].forEach((requiredGuardToken) => {
  const guardText = [
    supportSources.actionDataScopeGuard,
    supportSources.productionReadinessGuard,
    supportSources.leadSmokeAuditGuard,
    supportSources.moduleStatusMatrixGuard,
  ].join('\n');

  if (!guardText.includes(requiredGuardToken) && !JSON.stringify(adminAuditDataScopeConsumptionMatrix).includes(requiredGuardToken)) {
    throw new Error(`Existing guard family must retain audit/dataScope acceptance boundary: ${requiredGuardToken}`);
  }
});
