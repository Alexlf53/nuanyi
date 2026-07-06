import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  ADMIN_ACTION_RESULT_VIEW_MODEL_DEFAULT,
  ADMIN_RBAC_VIEW_MODEL_SEAM_MATRIX,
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
  seam: 'src/features/platform-pages/shared/admin-rbac-viewmodel-seams.ts',
  materialPreview: 'src/features/platform-pages/shared/admin-safe-material-preview.tsx',
  reviewLogDrawer: 'src/features/platform-pages/shared/review-log-drawer.tsx',
  companyHook: 'src/features/platform-pages/audit/use-company-onboarding-audit.ts',
  companyApi: 'src/features/platform-pages/audit/company-onboarding-api.ts',
  companyPolicy: 'src/features/platform-pages/audit/audit.model.tsx',
  jobApi: 'src/features/platform-pages/audit/job-audit-api.ts',
  disabilityApi: 'src/features/platform-pages/audit/disability-certification-audit-api.ts',
  disabilityPolicy: 'src/features/platform-pages/audit/disability-certification-audit-policy.ts',
  leadActionApi: 'src/features/platform-pages/leads/lead-pool-action-api.ts',
  leadPolicy: 'src/features/platform-pages/leads/lead-pool-policy.ts',
  leadWriteActionGuard: 'src/features/platform-pages/leads/lead-write-action-consumption.typecheck.ts',
  leadSmokeAuditGuard: 'src/features/platform-pages/leads/lead-uow-smoke-audit-gap.typecheck.ts',
  actionResultGuard: 'src/features/platform-pages/shared/admin-rbac-action-result-viewmodel-pack.typecheck.ts',
  moduleStatusMatrixGuard: 'src/features/platform-pages/shared/admin-mvp-module-status-matrix.typecheck.ts',
} as const;

const pageSources = Object.fromEntries(
  Object.entries(pageSourceFiles).map(([key, file]) => [key, readFileSync(join(projectRoot, file), 'utf8')]),
) as Record<keyof typeof pageSourceFiles, string>;

const supportSources = Object.fromEntries(
  Object.entries(supportSourceFiles).map(([key, file]) => [key, readFileSync(join(projectRoot, file), 'utf8')]),
) as Record<keyof typeof supportSourceFiles, string>;

if (ADMIN_ACTION_RESULT_VIEW_MODEL_DEFAULT !== 'action_result_absent_no_success_no_refresh') {
  throw new Error('Action result consumption guard must keep absent input from inventing success or refresh.');
}

const defaultActionResult = buildAdminActionResultViewModel();
if (
  defaultActionResult.actionExecuted !== false ||
  defaultActionResult.safeMessage !== null ||
  defaultActionResult.disabledReason !== null ||
  defaultActionResult.refreshNeeded !== false
) {
  throw new Error('Default action result view model must stay inert before real API action result fields land.');
}

const mappedActionResult = buildAdminActionResultViewModel({
  actionExecuted: true,
  safeMessage: '操作已完成',
  disabledReason: '暂无权限执行该操作，请联系管理员',
  refreshNeeded: true,
});
if (
  mappedActionResult.actionExecuted !== true ||
  mappedActionResult.safeMessage !== '操作已完成' ||
  mappedActionResult.disabledReason !== '暂无权限执行该操作，请联系管理员' ||
  mappedActionResult.refreshNeeded !== true
) {
  throw new Error('Action result seam must expose only stable safe action result fields.');
}

const actionResultConsumptionMatrix = [
  {
    route: '/audit/company-onboarding',
    actions: ['approve', 'reject', 'materialView', 'logRefresh'],
    stableFields: ['actionExecuted', 'safeMessage', 'disabledReason', 'refreshNeeded'],
    boundary: 'company hook/api/policy -> page safe state',
  },
  {
    route: '/audit/job-postings',
    actions: ['approve', 'reject', 'logRefresh'],
    stableFields: ['actionExecuted', 'safeMessage', 'disabledReason', 'refreshNeeded'],
    boundary: 'job api/policy -> page safe state',
  },
  {
    route: '/audit/disability-certifications',
    actions: ['approve', 'reject', 'materialView', 'logRefresh'],
    stableFields: ['actionExecuted', 'safeMessage', 'disabledReason', 'refreshNeeded'],
    boundary: 'disability api/policy/material preview -> page safe state',
  },
  {
    route: '/leads',
    actions: ['assign', 'followup', 'complete', 'detailRefresh', 'followRecords', 'operationLogsPlaceholder'],
    stableFields: ['actionExecuted', 'safeMessage', 'disabledReason', 'refreshNeeded'],
    boundary: 'lead adapter/action result/refresh helper -> page safe state',
  },
] as const;

actionResultConsumptionMatrix.forEach(({ route, stableFields }) => {
  const seamEntry = ADMIN_RBAC_VIEW_MODEL_SEAM_MATRIX.find((item) => item.route === route);

  if (!seamEntry?.actionResultInput.includes('AdminActionResultViewModel')) {
    throw new Error(`Action result consumption guard missing seam matrix entry for ${route}.`);
  }

  stableFields.forEach((field) => {
    if (!supportSources.seam.includes(field)) {
      throw new Error(`Action result seam must keep stable field ${field} for ${route}.`);
    }
  });
});

[
  ['company approve hook', supportSources.companyHook, 'companyOnboardingApi.approve({ reviewId: company.key })'],
  ['company reject hook', supportSources.companyHook, 'companyOnboardingApi.reject({'],
  ['company log refresh hook', supportSources.companyHook, 'companyOnboardingApi.logDetail'],
  ['company action policy approve', supportSources.companyPolicy, 'canApproveCompany('],
  ['company action policy reject', supportSources.companyPolicy, 'canRejectCompany('],
  ['company audit table actions', pageSources.companyAuditTable, 'onApprove'],
  ['company audit table actions', pageSources.companyAuditTable, 'onReject'],
  ['company log drawer', pageSources.companyAuditLogDrawer, 'ReviewLogDrawer'],
  ['company material view', pageSources.companyDetailDrawer, 'businessLicenseFileUrl'],
  ['job approve action', pageSources.jobAuditPage, 'await jobAuditApi.approve(job.auditTaskId)'],
  ['job reject action', pageSources.jobAuditPage, 'await jobAuditApi.reject(rejectingJob.auditTaskId, values.reason)'],
  ['job log refresh', pageSources.jobAuditPage, 'jobAuditApi.logDetail'],
  ['job log drawer', pageSources.jobAuditLogDrawer, 'ReviewLogDrawer'],
  ['job safe API error', supportSources.jobApi, 'getReviewErrorMessage'],
  ['disability approve action', pageSources.disabilityAuditPage, "runReviewAction(row, 'approve')"],
  ['disability reject action', pageSources.disabilityAuditPage, "runReviewAction(row, 'reject')"],
  ['disability safe action error', pageSources.disabilityAuditPage, 'getSafeDisabilityCertificationAuditErrorMessage(error'],
  ['disability log refresh', pageSources.disabilityAuditPage, 'disabilityCertificationAuditApi.logDetail'],
  ['disability action policy', supportSources.disabilityPolicy, 'getDisabilityCertificationReviewActionState('],
  ['disability material shared preview', pageSources.disabilityDisplay, 'AdminSafeMaterialPreview'],
  ['material shared open route', supportSources.materialPreview, 'buildAdminMaterialAccessHref(materialId)'],
  ['material shared open route', supportSources.materialPreview, '/api/admin/materials/'],
  ['review log shared drawer', supportSources.reviewLogDrawer, 'ReviewLogDrawerDetail'],
].forEach(([label, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`${label} must keep action result consumption behind adapter/facade/view model: ${requiredToken}`);
  }
});

[
  ['lead assign adapter call', pageSources.leadsPage, 'leadPoolApi.assign'],
  ['lead follow adapter call', pageSources.leadsPage, 'leadPoolApi.followup'],
  ['lead complete adapter call', pageSources.leadsPage, 'leadPoolApi.complete'],
  ['lead action result', pageSources.leadsPage, 'const updatedLead = await action()'],
  ['lead action success after adapter result', pageSources.leadsPage, 'messageApi.success(successMessage)'],
  ['lead refresh after action', pageSources.leadsPage, 'await refreshAfterAction(updatedLead)'],
  ['lead detail refresh', pageSources.leadsPage, 'await refreshDetail(updatedLead.leadId, updatedLead)'],
  ['lead safe action error', pageSources.leadsPage, 'messageApi.error(getSafeLeadPoolActionErrorMessage(error))'],
  ['lead safe refresh error', pageSources.leadsPage, "getSafeLeadPoolReadErrorMessage(error, '详情刷新失败，请稍后重试')"],
  ['lead action adapter mapper', supportSources.leadActionApi, 'return mapApplicationLeadForDisplay(assertApplicationLeadDetail(data));'],
  ['lead safe action policy', supportSources.leadPolicy, 'getSafeLeadPoolActionErrorMessage'],
  ['lead follow records placeholder', pageSources.leadDetailPanel, '跟进记录占位'],
  ['lead operation logs placeholder', pageSources.leadDetailPanel, '操作日志占位'],
  ['lead operation logs empty copy', pageSources.leadDetailPanel, '等待真实 API 返回操作日志'],
].forEach(([label, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`${label} must keep lead action result consumption boundary: ${requiredToken}`);
  }
});

const actionPageSources = {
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
  Object.entries(actionPageSources).forEach(([label, source]) => {
    if (source.includes(forbiddenToken)) {
      throw new Error(`${label} must not consume raw action result/RBAC/audit fields in page TSX: ${forbiddenToken}`);
    }
  });
});

[
  'messageApi.error(error',
  'messageApi.error(String(',
  'messageApi.error(error?.message',
  'messageApi.error(raw',
  'window.alert(error',
  'throw new Error(error',
].forEach((forbiddenToken) => {
  [pageSources.jobAuditPage, pageSources.disabilityAuditPage, pageSources.leadsPage].forEach((source) => {
    if (source.includes(forbiddenToken)) {
      throw new Error(`Action pages must not display raw backend/action errors: ${forbiddenToken}`);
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
    supportSources.leadWriteActionGuard,
    supportSources.leadSmokeAuditGuard,
    supportSources.actionResultGuard,
  ].join('\n');

  if (!guardText.includes(requiredToken)) {
    throw new Error(`Action result consumption guard must preserve audit-log production gap: ${requiredToken}`);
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
  ['module matrix guard', supportSources.moduleStatusMatrixGuard, '/settings/logs'],
  ['module matrix guard', supportSources.moduleStatusMatrixGuard, '/settings/configs'],
  ['module matrix guard', supportSources.moduleStatusMatrixGuard, '/risk'],
  ['module matrix guard', supportSources.moduleStatusMatrixGuard, '页面壳/占位'],
].forEach(([label, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`${label} must keep settings/logs/configs/risk readiness boundary: ${requiredToken}`);
  }
});
