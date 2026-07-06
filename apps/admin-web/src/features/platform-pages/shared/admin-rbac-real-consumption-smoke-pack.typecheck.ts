import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  ADMIN_REAL_ACTION_RESULT_VIEW_MODEL_DEFAULT,
  buildAdminRealActionResultViewModel,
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
  seam: 'src/features/platform-pages/shared/admin-rbac-viewmodel-seams.ts',
  realConsumptionGuard: 'src/features/platform-pages/shared/admin-rbac-real-consumption-pack.typecheck.ts',
  runtimeSmokeGuard: 'src/features/platform-pages/shared/admin-rbac-runtime-action-smoke-pack.typecheck.ts',
  productionDeltaGuard: 'src/features/platform-pages/shared/admin-rbac-production-readiness-delta-pack.typecheck.ts',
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
  moduleStatusMatrixGuard: 'src/features/platform-pages/shared/admin-mvp-module-status-matrix.typecheck.ts',
  leadsRiskSettingsGuard: 'src/features/platform-pages/shared/admin-leads-risk-settings.typecheck.ts',
} as const;

const pageSources = Object.fromEntries(
  Object.entries(pageSourceFiles).map(([key, file]) => [key, readFileSync(join(projectRoot, file), 'utf8')]),
) as Record<keyof typeof pageSourceFiles, string>;

const supportSources = Object.fromEntries(
  Object.entries(supportSourceFiles).map(([key, file]) => [key, readFileSync(join(projectRoot, file), 'utf8')]),
) as Record<keyof typeof supportSourceFiles, string>;

if (ADMIN_REAL_ACTION_RESULT_VIEW_MODEL_DEFAULT !== 'real_action_result_absent_no_success_no_refresh_no_audit_evidence') {
  throw new Error('Real consumption smoke must keep absent result from inventing success, refresh, or audit evidence.');
}

const absentRealActionResult = buildAdminRealActionResultViewModel();
if (
  absentRealActionResult.actionExecuted ||
  absentRealActionResult.safeMessage !== null ||
  absentRealActionResult.disabledReason !== null ||
  absentRealActionResult.refreshNeeded ||
  absentRealActionResult.auditEvidenceSummary !== null
) {
  throw new Error('Real consumption smoke must not fabricate success, refresh, or audit evidence from missing API fields.');
}

const mappedRealActionResult = buildAdminRealActionResultViewModel({
  actionExecuted: true,
  safeMessage: '操作已完成',
  disabledReason: '暂无权限执行该操作，请联系管理员',
  refreshNeeded: true,
  auditEvidenceSummary: '安全摘要',
});
if (
  !mappedRealActionResult.actionExecuted ||
  mappedRealActionResult.safeMessage !== '操作已完成' ||
  mappedRealActionResult.disabledReason !== '暂无权限执行该操作，请联系管理员' ||
  !mappedRealActionResult.refreshNeeded ||
  mappedRealActionResult.auditEvidenceSummary !== '安全摘要'
) {
  throw new Error('Real consumption smoke must expose only stable safe action result fields.');
}

const realActionRuntimeSmokeMatrix = [
  {
    route: '/audit/company-onboarding',
    actions: ['approve', 'reject', 'materialView', 'logRefresh'],
    stableFields: ['actionExecuted', 'safeMessage', 'disabledReason', 'refreshNeeded', 'auditEvidenceSummary'],
    successBoundary: 'adapter result + refreshRows',
    failureBoundary: 'safe review/list/log message only',
  },
  {
    route: '/audit/job-postings',
    actions: ['approve', 'reject', 'logRefresh'],
    stableFields: ['actionExecuted', 'safeMessage', 'disabledReason', 'refreshNeeded', 'auditEvidenceSummary'],
    successBoundary: 'adapter result + refreshRows + refreshTabCounts',
    failureBoundary: 'safe review/list/log message only',
  },
  {
    route: '/audit/disability-certifications',
    actions: ['approve', 'reject', 'materialView', 'logRefresh'],
    stableFields: ['actionExecuted', 'safeMessage', 'disabledReason', 'refreshNeeded', 'auditEvidenceSummary'],
    successBoundary: 'adapter result + refreshAfterReview',
    failureBoundary: 'safe disability audit message only',
  },
  {
    route: '/leads',
    actions: ['assign', 'followup', 'complete', 'detailRefresh', 'followRecords', 'operationLogs'],
    stableFields: ['actionExecuted', 'safeMessage', 'disabledReason', 'refreshNeeded', 'auditEvidenceSummary'],
    successBoundary: 'adapter result + refreshAfterAction',
    failureBoundary: 'safe action/read message, return null, no fake refresh',
  },
] as const;

[
  '/audit/company-onboarding',
  '/audit/job-postings',
  '/audit/disability-certifications',
  '/leads',
].forEach((route) => {
  if (!realActionRuntimeSmokeMatrix.some((item) => item.route === route)) {
    throw new Error(`Real action runtime smoke matrix is missing route: ${route}`);
  }
});

[
  ['company approve adapter result', pageSources.companyAuditPage, 'const approvedCompany = await approveCompany(company)'],
  ['company reject adapter result', pageSources.companyAuditPage, 'const rejectedCompany = await rejectCompany(values.reason)'],
  ['company refresh after success', pageSources.companyAuditPage, 'await refreshRows()'],
  ['company safe review failure', pageSources.companyAuditPage, 'messageApi.error(getReviewErrorMessage(error))'],
  ['company hook approve adapter', supportSources.companyHook, 'companyOnboardingApi.approve({ reviewId: company.key })'],
  ['company hook reject adapter', supportSources.companyHook, 'companyOnboardingApi.reject({'],
  ['company hook log adapter', supportSources.companyHook, 'companyOnboardingApi.logDetail'],
  ['company safe error helper', supportSources.companyApi, 'getSafeCompanyOnboardingAuditErrorMessage'],
  ['company review log drawer', pageSources.companyAuditLogDrawer, 'ReviewLogDrawer'],
  ['company material display boundary', pageSources.companyDetailDrawer, 'businessLicenseFileUrl'],
  ['job approve adapter result', pageSources.jobAuditPage, 'await jobAuditApi.approve(job.auditTaskId)'],
  ['job reject adapter result', pageSources.jobAuditPage, 'await jobAuditApi.reject(rejectingJob.auditTaskId, values.reason)'],
  ['job rows refresh after success', pageSources.jobAuditPage, 'void refreshRows(false)'],
  ['job tab refresh after success', pageSources.jobAuditPage, 'void refreshTabCounts()'],
  ['job safe review failure', pageSources.jobAuditPage, 'messageApi.error(getReviewErrorMessage(error))'],
  ['job safe log failure', pageSources.jobAuditPage, 'messageApi.error(\'加载失败\')'],
  ['job safe error helper', supportSources.jobApi, 'getReviewErrorMessage'],
  ['job review log drawer', pageSources.jobAuditLogDrawer, 'ReviewLogDrawer'],
  ['disability approve action', pageSources.disabilityAuditPage, "runReviewAction(row, 'approve')"],
  ['disability reject action', pageSources.disabilityAuditPage, "runReviewAction(row, 'reject')"],
  ['disability approve adapter result', pageSources.disabilityAuditPage, 'await disabilityCertificationAuditApi.approve(row.key)'],
  ['disability reject adapter result', pageSources.disabilityAuditPage, 'await disabilityCertificationAuditApi.reject(row.key)'],
  ['disability refresh after success', pageSources.disabilityAuditPage, 'await refreshAfterReview(updatedDetail)'],
  ['disability safe review failure', pageSources.disabilityAuditPage, "getSafeDisabilityCertificationAuditErrorMessage(error, '审核操作失败，请稍后重试')"],
  ['disability safe log failure', pageSources.disabilityAuditPage, "setLogErrorMessage('审核日志刷新失败，请稍后重试')"],
  ['disability material shared preview', pageSources.disabilityDisplay, 'AdminSafeMaterialPreview'],
  ['disability material open route', supportSources.materialPreview, 'buildAdminMaterialAccessHref(materialId)'],
  ['disability policy state gate', supportSources.disabilityPolicy, 'getDisabilityCertificationReviewActionState('],
  ['shared review log safe detail', supportSources.reviewLogDrawer, 'ReviewLogDrawerDetail'],
].forEach(([label, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`${label} must stay in real action runtime smoke matrix: ${requiredToken}`);
  }
});

[
  ['lead assign adapter', pageSources.leadsPage, 'leadPoolApi.assign'],
  ['lead follow adapter', pageSources.leadsPage, 'leadPoolApi.followup'],
  ['lead complete adapter', pageSources.leadsPage, 'leadPoolApi.complete'],
  ['lead action adapter result', pageSources.leadsPage, 'const updatedLead = await action()'],
  ['lead refresh after result', pageSources.leadsPage, 'await refreshAfterAction(updatedLead)'],
  ['lead safe action failure', pageSources.leadsPage, 'messageApi.error(getSafeLeadPoolActionErrorMessage(error))'],
  ['lead failure returns null', pageSources.leadsPage, 'return null'],
  ['lead modal closes only after result', pageSources.leadsPage, 'if (updatedLead)'],
  ['lead refresh failure safe copy', pageSources.leadsPage, "getSafeLeadPoolReadErrorMessage(error, '详情刷新失败，请稍后重试')"],
  ['lead action adapter mapper', supportSources.leadActionApi, 'return mapApplicationLeadForDisplay(assertApplicationLeadDetail(data));'],
  ['lead safe policy', supportSources.leadPolicy, 'getSafeLeadPoolActionErrorMessage'],
  ['lead operation logs placeholder', pageSources.leadDetailPanel, '操作日志占位'],
  ['lead operation logs gap copy', pageSources.leadDetailPanel, '等待真实 API 返回操作日志'],
].forEach(([label, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`${label} must keep lead real action smoke boundary: ${requiredToken}`);
  }
});

const protectedPageSources = {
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
  'runtimeEnforced',
  'productionReady',
  'statusCode',
  'raw backend',
  'rawBackendError',
  'preflight',
  'gapMatrix',
  'internalRoleMap',
  'permissions.includes',
  'session.permissions',
  'roles.includes',
].forEach((forbiddenToken) => {
  Object.entries(protectedPageSources).forEach(([label, source]) => {
    if (source.includes(forbiddenToken)) {
      throw new Error(`${label} must not directly consume raw real action/RBAC fields: ${forbiddenToken}`);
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
  [
    pageSources.companyAuditPage,
    pageSources.jobAuditPage,
    pageSources.disabilityAuditPage,
    pageSources.leadsPage,
  ].forEach((source) => {
    if (source.includes(forbiddenToken)) {
      throw new Error(`Real action smoke must not show raw error or fake success from failure: ${forbiddenToken}`);
    }
  });
});

[
  'actionExecuted',
  'safeMessage',
  'disabledReason',
  'refreshNeeded',
  'auditEvidenceSummary',
  'adapter/facade/view model',
].forEach((requiredToken) => {
  const guardText = [
    supportSources.seam,
    supportSources.realConsumptionGuard,
    supportSources.runtimeSmokeGuard,
    supportSources.productionDeltaGuard,
    JSON.stringify(realActionRuntimeSmokeMatrix),
  ].join('\n');

  if (!guardText.includes(requiredToken)) {
    throw new Error(`Real action smoke guard family must document stable field boundary: ${requiredToken}`);
  }
});

[
  '不等于真实审计日志生产闭环',
  '写动作 smoke 不等于真实审计日志生产闭环',
  'operationLogs',
  '等待真实 API 返回操作日志',
].forEach((requiredToken) => {
  const guardText = [
    supportSources.leadSmokeAuditGuard,
    supportSources.realConsumptionGuard,
    supportSources.runtimeSmokeGuard,
    JSON.stringify(realActionRuntimeSmokeMatrix),
  ].join('\n');

  if (!guardText.includes(requiredToken)) {
    throw new Error(`Real action smoke must keep audit-log production gap: ${requiredToken}`);
  }
});

[
  '生产审计日志已完成',
  '审计日志生产闭环',
  'foundation audit-log 生产查询已完成',
  '生产配置中心已完成',
  '配置中心生产闭环',
  '风控闭环已完成',
  '风控生产闭环',
  '生产 RBAC 已完成',
  '权限已全量启用',
  'productionReady=true',
].forEach((forbiddenCopy) => {
  [
    ['settings logs page', pageSources.settingsLogsPage],
    ['settings configs page', pageSources.settingsConfigsPage],
    ['risk page', pageSources.riskPage],
  ].forEach(([label, source]) => {
    if (source.includes(forbiddenCopy)) {
      throw new Error(`${label} must not overstate production readiness: ${forbiddenCopy}`);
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
  ['module matrix logs', supportSources.moduleStatusMatrixGuard, '/settings/logs'],
  ['module matrix configs', supportSources.moduleStatusMatrixGuard, '/settings/configs'],
  ['module matrix risk', supportSources.moduleStatusMatrixGuard, '/risk'],
  ['logs guard boundary', supportSources.leadsRiskSettingsGuard, '操作日志只做展示'],
].forEach(([label, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`${label} must keep audit evidence summary safe rendering boundary: ${requiredToken}`);
  }
});
