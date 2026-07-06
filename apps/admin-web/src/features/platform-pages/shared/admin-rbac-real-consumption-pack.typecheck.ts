import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  ADMIN_REAL_ACTION_RESULT_VIEW_MODEL_DEFAULT,
  ADMIN_RBAC_VIEW_MODEL_SEAM_MATRIX,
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
  actionResultConsumptionGuard: 'src/features/platform-pages/shared/admin-rbac-action-result-consumption-guard-pack.typecheck.ts',
  productionDeltaGuard: 'src/features/platform-pages/shared/admin-rbac-production-readiness-delta-pack.typecheck.ts',
  runtimeSmokeGuard: 'src/features/platform-pages/shared/admin-rbac-runtime-action-smoke-pack.typecheck.ts',
  moduleStatusMatrixGuard: 'src/features/platform-pages/shared/admin-mvp-module-status-matrix.typecheck.ts',
  leadSmokeAuditGuard: 'src/features/platform-pages/leads/lead-uow-smoke-audit-gap.typecheck.ts',
  leadsRiskSettingsGuard: 'src/features/platform-pages/shared/admin-leads-risk-settings.typecheck.ts',
} as const;

const pageSources = Object.fromEntries(
  Object.entries(pageSourceFiles).map(([key, file]) => [key, readFileSync(join(projectRoot, file), 'utf8')]),
) as Record<keyof typeof pageSourceFiles, string>;

const supportSources = Object.fromEntries(
  Object.entries(supportSourceFiles).map(([key, file]) => [key, readFileSync(join(projectRoot, file), 'utf8')]),
) as Record<keyof typeof supportSourceFiles, string>;

if (ADMIN_REAL_ACTION_RESULT_VIEW_MODEL_DEFAULT !== 'real_action_result_absent_no_success_no_refresh_no_audit_evidence') {
  throw new Error('Real action result consumption seam must not fabricate success, refresh, or audit evidence.');
}

const absentRealActionResult = buildAdminRealActionResultViewModel();
if (
  absentRealActionResult.actionExecuted ||
  absentRealActionResult.safeMessage !== null ||
  absentRealActionResult.disabledReason !== null ||
  absentRealActionResult.refreshNeeded ||
  absentRealActionResult.auditEvidenceSummary !== null
) {
  throw new Error('Absent real action result must stay inert until API returns stable business fields.');
}

const mappedRealActionResult = buildAdminRealActionResultViewModel({
  actionExecuted: true,
  safeMessage: '操作已完成',
  disabledReason: '暂无权限执行该操作，请联系管理员',
  refreshNeeded: true,
  auditEvidenceSummary: '安全审计证据摘要',
});
if (
  !mappedRealActionResult.actionExecuted ||
  mappedRealActionResult.safeMessage !== '操作已完成' ||
  mappedRealActionResult.disabledReason !== '暂无权限执行该操作，请联系管理员' ||
  !mappedRealActionResult.refreshNeeded ||
  mappedRealActionResult.auditEvidenceSummary !== '安全审计证据摘要'
) {
  throw new Error('Real action result seam must expose only stable safe action result fields.');
}

const auditCenterRealConsumptionMatrix = [
  {
    route: '/audit/company-onboarding',
    actions: ['approve', 'reject', 'materialView', 'logRefresh'],
    stableFields: ['actionExecuted', 'safeMessage', 'disabledReason', 'refreshNeeded', 'auditEvidenceSummary'],
    futureBoundary: 'adapter/facade/view model only',
  },
  {
    route: '/audit/job-postings',
    actions: ['approve', 'reject', 'logRefresh'],
    stableFields: ['actionExecuted', 'safeMessage', 'disabledReason', 'refreshNeeded', 'auditEvidenceSummary'],
    futureBoundary: 'adapter/facade/view model only',
  },
  {
    route: '/audit/disability-certifications',
    actions: ['approve', 'reject', 'materialView', 'logRefresh'],
    stableFields: ['actionExecuted', 'safeMessage', 'disabledReason', 'refreshNeeded', 'auditEvidenceSummary'],
    futureBoundary: 'adapter/facade/view model only',
  },
] as const;

const leadRealConsumptionMatrix = [
  {
    route: '/leads',
    actions: ['assign', 'followup', 'complete', 'detailRefresh', 'followRecords', 'operationLogs'],
    stableFields: ['actionExecuted', 'safeMessage', 'disabledReason', 'refreshNeeded', 'auditEvidenceSummary'],
    productionGap: 'operationLogs are not foundation audit-log production query',
    futureBoundary: 'adapter/facade/view model only',
  },
] as const;

auditCenterRealConsumptionMatrix.forEach(({ route, stableFields, futureBoundary }) => {
  const seamEntry = ADMIN_RBAC_VIEW_MODEL_SEAM_MATRIX.find((item) => item.route === route);

  if (!seamEntry?.actionResultInput.includes('AdminActionResultViewModel')) {
    throw new Error(`Real action result seam matrix missing audit route: ${route}`);
  }

  stableFields.forEach((field) => {
    if (!supportSources.seam.includes(field)) {
      throw new Error(`Real action result seam must keep stable field ${field} for ${route}.`);
    }
  });

  if (futureBoundary !== 'adapter/facade/view model only') {
    throw new Error(`Real action result boundary must stay in adapter/facade/view model for ${route}.`);
  }
});

if (!leadRealConsumptionMatrix.some((item) => item.route === '/leads')) {
  throw new Error('Lead real action result matrix must include /leads.');
}

[
  ['company approve hook', supportSources.companyHook, 'companyOnboardingApi.approve({ reviewId: company.key })'],
  ['company reject hook', supportSources.companyHook, 'companyOnboardingApi.reject({'],
  ['company log refresh hook', supportSources.companyHook, 'companyOnboardingApi.logDetail'],
  ['company action policy approve', supportSources.companyPolicy, 'canApproveCompany('],
  ['company action policy reject', supportSources.companyPolicy, 'canRejectCompany('],
  ['company safe error helper', supportSources.companyApi, 'getSafeCompanyOnboardingAuditErrorMessage'],
  ['company material current display', pageSources.companyDetailDrawer, 'businessLicenseFileUrl'],
  ['company shared review log drawer', pageSources.companyAuditLogDrawer, 'ReviewLogDrawer'],
  ['job approve action', pageSources.jobAuditPage, 'await jobAuditApi.approve(job.auditTaskId)'],
  ['job reject action', pageSources.jobAuditPage, 'await jobAuditApi.reject(rejectingJob.auditTaskId, values.reason)'],
  ['job log refresh', pageSources.jobAuditPage, 'jobAuditApi.logDetail'],
  ['job shared review log drawer', pageSources.jobAuditLogDrawer, 'ReviewLogDrawer'],
  ['job safe error helper', supportSources.jobApi, 'getReviewErrorMessage'],
  ['disability approve action', pageSources.disabilityAuditPage, "runReviewAction(row, 'approve')"],
  ['disability reject action', pageSources.disabilityAuditPage, "runReviewAction(row, 'reject')"],
  ['disability log refresh', pageSources.disabilityAuditPage, 'disabilityCertificationAuditApi.logDetail'],
  ['disability safe error helper', supportSources.disabilityApi, 'getSafeDisabilityCertificationAuditErrorMessage'],
  ['disability action policy', supportSources.disabilityPolicy, 'getDisabilityCertificationReviewActionState('],
  ['disability controlled material preview', pageSources.disabilityDisplay, 'AdminSafeMaterialPreview'],
  ['material shared open route', supportSources.materialPreview, 'buildAdminMaterialAccessHref(materialId)'],
  ['review log safe drawer detail', supportSources.reviewLogDrawer, 'ReviewLogDrawerDetail'],
].forEach(([label, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`${label} must stay behind adapter/facade/view model for real action result consumption: ${requiredToken}`);
  }
});

[
  ['lead assign adapter call', pageSources.leadsPage, 'leadPoolApi.assign'],
  ['lead follow adapter call', pageSources.leadsPage, 'leadPoolApi.followup'],
  ['lead complete adapter call', pageSources.leadsPage, 'leadPoolApi.complete'],
  ['lead adapter mapped result', supportSources.leadActionApi, 'return mapApplicationLeadForDisplay(assertApplicationLeadDetail(data));'],
  ['lead action result source', pageSources.leadsPage, 'const updatedLead = await action()'],
  ['lead refresh after action', pageSources.leadsPage, 'await refreshAfterAction(updatedLead)'],
  ['lead action failure safe copy', pageSources.leadsPage, 'messageApi.error(getSafeLeadPoolActionErrorMessage(error))'],
  ['lead failure returns null', pageSources.leadsPage, 'return null'],
  ['lead safe policy', supportSources.leadPolicy, 'getSafeLeadPoolActionErrorMessage'],
  ['lead operation logs placeholder', pageSources.leadDetailPanel, '操作日志占位'],
  ['lead operation logs missing API copy', pageSources.leadDetailPanel, '等待真实 API 返回操作日志'],
].forEach(([label, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`${label} must keep lead real action result boundary: ${requiredToken}`);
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
  'dataScope',
  'reviewerScope',
  'policySource',
  'permissionSource',
  'realPermissionSource',
  'diagnostics',
  'statusCode',
  'raw backend',
  'rawBackendError',
  'runtimeEnforced',
  'productionReady',
  'preflight',
  'gapMatrix',
  'internalRoleMap',
  'permissions.includes',
  'session.permissions',
  'roles.includes',
].forEach((forbiddenToken) => {
  Object.entries(protectedPageSources).forEach(([label, source]) => {
    if (source.includes(forbiddenToken)) {
      throw new Error(`${label} must not directly consume raw RBAC/action result fields: ${forbiddenToken}`);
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
  [pageSources.companyAuditPage, pageSources.jobAuditPage, pageSources.disabilityAuditPage, pageSources.leadsPage].forEach((source) => {
    if (source.includes(forbiddenToken)) {
      throw new Error(`Action pages must not display raw backend/action errors: ${forbiddenToken}`);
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
    supportSources.actionResultConsumptionGuard,
    supportSources.productionDeltaGuard,
    supportSources.runtimeSmokeGuard,
    supportSources.seam,
    JSON.stringify(auditCenterRealConsumptionMatrix),
    JSON.stringify(leadRealConsumptionMatrix),
  ].join('\n');

  if (!guardText.includes(requiredToken)) {
    throw new Error(`Real consumption guard family must document stable field boundary: ${requiredToken}`);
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
    supportSources.actionResultConsumptionGuard,
    JSON.stringify(leadRealConsumptionMatrix),
  ].join('\n');

  if (!guardText.includes(requiredToken)) {
    throw new Error(`Lead real action result guard must preserve audit-log production gap: ${requiredToken}`);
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
  ['module matrix logs', supportSources.moduleStatusMatrixGuard, '/settings/logs'],
  ['module matrix configs', supportSources.moduleStatusMatrixGuard, '/settings/configs'],
  ['module matrix risk', supportSources.moduleStatusMatrixGuard, '/risk'],
  ['logs guard boundary', supportSources.leadsRiskSettingsGuard, '操作日志只做展示'],
].forEach(([label, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`${label} must keep settings/logs/configs/risk production boundary: ${requiredToken}`);
  }
});
