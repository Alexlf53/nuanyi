import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  ADMIN_ACTION_RESULT_VIEW_MODEL_DEFAULT,
  buildAdminActionResultViewModel,
} from './admin-rbac-viewmodel-seams';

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
  actionConsumptionGuard: 'src/features/platform-pages/shared/admin-rbac-action-result-consumption-guard-pack.typecheck.ts',
  actionViewModelGuard: 'src/features/platform-pages/shared/admin-rbac-action-result-viewmodel-pack.typecheck.ts',
  materialPreview: 'src/features/platform-pages/shared/admin-safe-material-preview.tsx',
  reviewLogDrawer: 'src/features/platform-pages/shared/review-log-drawer.tsx',
  companyHook: 'src/features/platform-pages/audit/use-company-onboarding-audit.ts',
  companyApi: 'src/features/platform-pages/audit/company-onboarding-api.ts',
  jobApi: 'src/features/platform-pages/audit/job-audit-api.ts',
  disabilityApi: 'src/features/platform-pages/audit/disability-certification-audit-api.ts',
  disabilityPolicy: 'src/features/platform-pages/audit/disability-certification-audit-policy.ts',
  leadActionApi: 'src/features/platform-pages/leads/lead-pool-action-api.ts',
  leadPolicy: 'src/features/platform-pages/leads/lead-pool-policy.ts',
  leadSmokeAuditGuard: 'src/features/platform-pages/leads/lead-uow-smoke-audit-gap.typecheck.ts',
  moduleMatrixGuard: 'src/features/platform-pages/shared/admin-mvp-module-status-matrix.typecheck.ts',
} as const;

const pageSources = Object.fromEntries(
  Object.entries(pageSourceFiles).map(([key, file]) => [key, readFileSync(join(projectRoot, file), 'utf8')]),
) as Record<keyof typeof pageSourceFiles, string>;

const supportSources = Object.fromEntries(
  Object.entries(supportSourceFiles).map(([key, file]) => [key, readFileSync(join(projectRoot, file), 'utf8')]),
) as Record<keyof typeof supportSourceFiles, string>;

if (ADMIN_ACTION_RESULT_VIEW_MODEL_DEFAULT !== 'action_result_absent_no_success_no_refresh') {
  throw new Error('Runtime smoke must keep action result default from inventing success or refresh.');
}

const absentActionResult = buildAdminActionResultViewModel();
if (
  absentActionResult.actionExecuted ||
  absentActionResult.refreshNeeded ||
  absentActionResult.safeMessage !== null ||
  absentActionResult.disabledReason !== null
) {
  throw new Error('Runtime smoke must keep absent action result inert.');
}

const runtimeActionSmokeMatrix = [
  {
    route: '/audit/company-onboarding',
    runtimeActions: ['approve', 'reject', 'materialView', 'logRefresh'],
    successBoundary: 'adapter result + refreshRows',
    failureBoundary: 'safe review/list/log message only',
  },
  {
    route: '/audit/job-postings',
    runtimeActions: ['approve', 'reject', 'logRefresh'],
    successBoundary: 'adapter result + refreshRows + refreshTabCounts',
    failureBoundary: 'safe review/list/log message only',
  },
  {
    route: '/audit/disability-certifications',
    runtimeActions: ['approve', 'reject', 'materialView', 'logRefresh'],
    successBoundary: 'adapter result + refreshAfterReview',
    failureBoundary: 'safe disability audit message only',
  },
  {
    route: '/leads',
    runtimeActions: ['assign', 'followup', 'complete', 'detailRefresh', 'followRecords', 'operationLogsPlaceholder'],
    successBoundary: 'adapter result + refreshAfterAction',
    failureBoundary: 'safe action/read message, return null, no local success fabrication',
  },
] as const;

[
  '/audit/company-onboarding',
  '/audit/job-postings',
  '/audit/disability-certifications',
  '/leads',
].forEach((route) => {
  if (!runtimeActionSmokeMatrix.some((item) => item.route === route)) {
    throw new Error(`Runtime action smoke matrix is missing route: ${route}`);
  }
});

[
  ['company approve runtime path', pageSources.companyAuditPage, 'const approvedCompany = await approveCompany(company)'],
  ['company approve safe success', pageSources.companyAuditPage, 'messageApi.success(`${approvedCompany.companyShortName} 已通过`)'],
  ['company approve refresh', pageSources.companyAuditPage, 'await refreshRows()'],
  ['company approve failure safe copy', pageSources.companyAuditPage, 'messageApi.error(getReviewErrorMessage(error))'],
  ['company reject runtime path', pageSources.companyAuditPage, 'const rejectedCompany = await rejectCompany(values.reason)'],
  ['company reject safe success', pageSources.companyAuditPage, 'messageApi.warning(`${rejectedCompany.companyShortName} 已驳回`)'],
  ['company reject refresh', pageSources.companyAuditPage, 'await refreshRows()'],
  ['company log runtime path', pageSources.companyAuditPage, 'void viewCompanyLogs(company.key)'],
  ['company hook approve adapter', supportSources.companyHook, 'companyOnboardingApi.approve({ reviewId: company.key })'],
  ['company hook reject adapter', supportSources.companyHook, 'companyOnboardingApi.reject({'],
  ['company hook log adapter', supportSources.companyHook, 'companyOnboardingApi.logDetail'],
  ['company log drawer shared runtime', pageSources.companyAuditLogDrawer, 'ReviewLogDrawer'],
  ['company material runtime field', pageSources.companyDetailDrawer, 'businessLicenseFileUrl'],
].forEach(([label, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`${label} must keep audit runtime action smoke path: ${requiredToken}`);
  }
});

[
  ['job approve runtime path', pageSources.jobAuditPage, 'await jobAuditApi.approve(job.auditTaskId)'],
  ['job approve safe success', pageSources.jobAuditPage, 'messageApi.success(`${job.jobTitle} 已通过`)'],
  ['job approve rows refresh', pageSources.jobAuditPage, 'void refreshRows(false)'],
  ['job approve counts refresh', pageSources.jobAuditPage, 'void refreshTabCounts()'],
  ['job reject runtime path', pageSources.jobAuditPage, 'await jobAuditApi.reject(rejectingJob.auditTaskId, values.reason)'],
  ['job reject safe success', pageSources.jobAuditPage, 'messageApi.warning(`${rejectingJob.jobTitle} 已驳回`)'],
  ['job reject failure safe copy', pageSources.jobAuditPage, 'messageApi.error(getReviewErrorMessage(error))'],
  ['job log runtime path', pageSources.jobAuditPage, 'jobAuditApi.logDetail'],
  ['job log failure safe copy', pageSources.jobAuditPage, 'messageApi.error(\'加载失败\')'],
  ['job log drawer shared runtime', pageSources.jobAuditLogDrawer, 'ReviewLogDrawer'],
  ['job API safe review message', supportSources.jobApi, 'getReviewErrorMessage'],
].forEach(([label, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`${label} must keep job audit runtime smoke path: ${requiredToken}`);
  }
});

[
  ['disability approve runtime path', pageSources.disabilityAuditPage, "runReviewAction(row, 'approve')"],
  ['disability reject runtime path', pageSources.disabilityAuditPage, "runReviewAction(row, 'reject')"],
  ['disability adapter approve', pageSources.disabilityAuditPage, 'await disabilityCertificationAuditApi.approve(row.key)'],
  ['disability adapter reject', pageSources.disabilityAuditPage, 'await disabilityCertificationAuditApi.reject(row.key)'],
  ['disability safe success', pageSources.disabilityAuditPage, "messageApi.success(action === 'approve' ? '已通过' : '已驳回')"],
  ['disability refresh after review', pageSources.disabilityAuditPage, 'await refreshAfterReview(updatedDetail)'],
  ['disability safe review failure', pageSources.disabilityAuditPage, "getSafeDisabilityCertificationAuditErrorMessage(error, '审核操作失败，请稍后重试')"],
  ['disability log refresh after review', pageSources.disabilityAuditPage, 'disabilityCertificationAuditApi.logDetail(updatedDetail.key)'],
  ['disability log failure safe state', pageSources.disabilityAuditPage, "setLogErrorMessage('审核日志刷新失败，请稍后重试')"],
  ['disability material shared preview', pageSources.disabilityDisplay, 'AdminSafeMaterialPreview'],
  ['disability material open route', supportSources.materialPreview, 'buildAdminMaterialAccessHref(materialId)'],
  ['disability material open route', supportSources.materialPreview, '/api/admin/materials/'],
  ['disability policy state gate', supportSources.disabilityPolicy, 'getDisabilityCertificationReviewActionState('],
].forEach(([label, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`${label} must keep disability audit runtime smoke path: ${requiredToken}`);
  }
});

[
  ['lead assign runtime path', pageSources.leadsPage, 'leadPoolApi.assign'],
  ['lead follow runtime path', pageSources.leadsPage, 'leadPoolApi.followup'],
  ['lead complete runtime path', pageSources.leadsPage, 'leadPoolApi.complete'],
  ['lead adapter result source', pageSources.leadsPage, 'const updatedLead = await action()'],
  ['lead success after adapter result', pageSources.leadsPage, 'messageApi.success(successMessage)'],
  ['lead refresh after action', pageSources.leadsPage, 'await refreshAfterAction(updatedLead)'],
  ['lead list refresh', pageSources.leadsPage, 'await loadRows(submittedQuery)'],
  ['lead detail refresh', pageSources.leadsPage, 'await refreshDetail(updatedLead.leadId, updatedLead)'],
  ['lead action failure safe copy', pageSources.leadsPage, 'messageApi.error(getSafeLeadPoolActionErrorMessage(error))'],
  ['lead failure returns null', pageSources.leadsPage, 'return null'],
  ['lead submitting reset', pageSources.leadsPage, 'setIsActionSubmitting(false)'],
  ['lead assign modal closes only after result', pageSources.leadsPage, 'if (updatedLead)'],
  ['lead refresh failure safe copy', pageSources.leadsPage, "getSafeLeadPoolReadErrorMessage(error, '详情刷新失败，请稍后重试')"],
  ['lead action adapter mapper', supportSources.leadActionApi, 'return mapApplicationLeadForDisplay(assertApplicationLeadDetail(data));'],
  ['lead safe policy error', supportSources.leadPolicy, 'getSafeLeadPoolActionErrorMessage'],
  ['lead operation logs placeholder', pageSources.leadDetailPanel, '操作日志占位'],
  ['lead operation logs empty', pageSources.leadDetailPanel, '等待真实 API 返回操作日志'],
].forEach(([label, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`${label} must keep lead runtime smoke path: ${requiredToken}`);
  }
});

const runtimePageSources = {
  companyAuditPage: pageSources.companyAuditPage,
  companyAuditTable: pageSources.companyAuditTable,
  companyDetailDrawer: pageSources.companyDetailDrawer,
  companyAuditLogDrawer: pageSources.companyAuditLogDrawer,
  jobAuditPage: pageSources.jobAuditPage,
  jobAuditTable: pageSources.jobAuditTable,
  jobAuditLogDrawer: pageSources.jobAuditLogDrawer,
  disabilityAuditPage: pageSources.disabilityAuditPage,
  disabilityDisplay: pageSources.disabilityDisplay,
  leadsPage: pageSources.leadsPage,
  leadActionRenderer: pageSources.leadActionRenderer,
  leadDetailPanel: pageSources.leadDetailPanel,
} as const;

[
  'diagnostics',
  'policySource',
  'permissionSource',
  'realPermissionSource',
  'dataScope',
  'reviewerScope',
  'reviewerDataScope',
  'preflight',
  'runtimeEnforced',
  'productionReady',
  'statusCode',
  'raw backend',
  'rawBackendError',
  'auditLogEvidence',
  'permissions.includes',
  'session.permissions',
  'roles.includes',
  'internalRoleMap',
  'gapMatrix',
].forEach((forbiddenToken) => {
  Object.entries(runtimePageSources).forEach(([label, source]) => {
    if (source.includes(forbiddenToken)) {
      throw new Error(`${label} must not expose raw runtime action/RBAC fields: ${forbiddenToken}`);
    }
  });
});

[
  'messageApi.error(error',
  'messageApi.error(String(',
  'messageApi.error(error?.message',
  'messageApi.error(raw',
  'messageApi.success(error',
  'window.alert(error',
].forEach((forbiddenToken) => {
  [pageSources.companyAuditPage, pageSources.jobAuditPage, pageSources.disabilityAuditPage, pageSources.leadsPage].forEach((source) => {
    if (source.includes(forbiddenToken)) {
      throw new Error(`Runtime action smoke must not display raw error or fabricate success from failure: ${forbiddenToken}`);
    }
  });
});

[
  '不等于真实审计日志生产闭环',
  '写动作 smoke 不等于真实审计日志生产闭环',
  'operationLogs',
  '等待真实 API 返回操作日志',
].forEach((requiredToken) => {
  const guardText = [
    supportSources.leadSmokeAuditGuard,
    supportSources.actionConsumptionGuard,
    supportSources.actionViewModelGuard,
  ].join('\n');

  if (!guardText.includes(requiredToken)) {
    throw new Error(`Runtime action smoke must keep audit-log production gap: ${requiredToken}`);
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
  '生产能力已完成',
].forEach((forbiddenCopy) => {
  [
    ['settings logs page', pageSources.settingsLogsPage],
    ['settings configs page', pageSources.settingsConfigsPage],
    ['risk page', pageSources.riskPage],
  ].forEach(([label, source]) => {
    if (source.includes(forbiddenCopy)) {
      throw new Error(`${label} must not overstate production capability: ${forbiddenCopy}`);
    }
  });
});

[
  ['settings logs page', pageSources.settingsLogsPage, '操作日志只做展示'],
  ['settings logs page', pageSources.settingsLogsPage, '不能反向驱动业务状态'],
  ['settings configs page', pageSources.settingsConfigsPage, '配置项和启用状态仅为 UI mock'],
  ['settings configs page', pageSources.settingsConfigsPage, '正式系统配置契约后续应由公共底座/API 承接'],
  ['risk page', pageSources.riskPage, '风控能力后续接入前不伪造验收数据'],
  ['risk page', pageSources.riskPage, '暂不代表真实风险复核数据'],
  ['module matrix logs', supportSources.moduleMatrixGuard, '/settings/logs'],
  ['module matrix configs', supportSources.moduleMatrixGuard, '/settings/configs'],
  ['module matrix risk', supportSources.moduleMatrixGuard, '/risk'],
  ['module matrix boundary', supportSources.moduleMatrixGuard, '页面壳/占位'],
].forEach(([label, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`${label} must keep runtime smoke production-boundary token: ${requiredToken}`);
  }
});
