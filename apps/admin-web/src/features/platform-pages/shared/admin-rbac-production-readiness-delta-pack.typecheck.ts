import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  ADMIN_ACTION_RESULT_VIEW_MODEL_DEFAULT,
  ADMIN_AUDIT_LOG_EVIDENCE_VIEW_MODEL_DEFAULT,
  ADMIN_DATASCOPE_ACTION_VIEW_MODEL_DEFAULT,
  ADMIN_RBAC_VIEW_MODEL_SEAM_MATRIX,
  buildAdminActionResultViewModel,
  buildAdminAuditLogEvidenceViewModel,
  buildAdminDataScopeActionViewModel,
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
  actionConsumptionGuard: 'src/features/platform-pages/shared/admin-rbac-action-result-consumption-guard-pack.typecheck.ts',
  runtimeSmokeGuard: 'src/features/platform-pages/shared/admin-rbac-runtime-action-smoke-pack.typecheck.ts',
  productionReadinessGuard: 'src/features/platform-pages/shared/admin-rbac-production-readiness-pack.typecheck.ts',
  companyHook: 'src/features/platform-pages/audit/use-company-onboarding-audit.ts',
  companyApi: 'src/features/platform-pages/audit/company-onboarding-api.ts',
  companyPolicy: 'src/features/platform-pages/audit/audit.model.tsx',
  jobApi: 'src/features/platform-pages/audit/job-audit-api.ts',
  disabilityApi: 'src/features/platform-pages/audit/disability-certification-audit-api.ts',
  disabilityPolicy: 'src/features/platform-pages/audit/disability-certification-audit-policy.ts',
  materialPreview: 'src/features/platform-pages/shared/admin-safe-material-preview.tsx',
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

if (ADMIN_ACTION_RESULT_VIEW_MODEL_DEFAULT !== 'action_result_absent_no_success_no_refresh') {
  throw new Error('Production readiness delta must not default action result to success or refresh.');
}

if (ADMIN_DATASCOPE_ACTION_VIEW_MODEL_DEFAULT !== 'datascope_absent_keep_current_ui_behavior') {
  throw new Error('Production readiness delta must keep dataScope absence from changing current UI behavior.');
}

if (ADMIN_AUDIT_LOG_EVIDENCE_VIEW_MODEL_DEFAULT !== 'audit_log_evidence_absent_safe_display_only') {
  throw new Error('Production readiness delta must keep audit evidence absent and safe-display-only.');
}

const absentActionResult = buildAdminActionResultViewModel();
const absentDataScope = buildAdminDataScopeActionViewModel();
const absentAuditEvidence = buildAdminAuditLogEvidenceViewModel();

if (
  absentActionResult.actionExecuted ||
  absentActionResult.refreshNeeded ||
  absentActionResult.safeMessage !== null ||
  absentActionResult.disabledReason !== null
) {
  throw new Error('Absent action result must not fabricate success, message, disabled reason, or refresh.');
}

if (
  absentDataScope.canAct !== true ||
  absentDataScope.canReadScopedRecords !== true ||
  absentDataScope.safeMessage !== null ||
  absentDataScope.disabledReason !== null ||
  absentDataScope.scopeLabel !== null
) {
  throw new Error('Absent dataScope must keep current action/list UI behavior.');
}

if (
  absentAuditEvidence.evidenceId !== null ||
  absentAuditEvidence.safeActorLabel !== null ||
  absentAuditEvidence.safeOperationLabel !== null ||
  absentAuditEvidence.safeSummary !== null ||
  absentAuditEvidence.safeTimeLabel !== null
) {
  throw new Error('Absent audit evidence must not fabricate production audit-log display.');
}

const auditCenterProductionDeltaMatrix = [
  {
    route: '/audit/company-onboarding',
    runtimePaths: ['approve', 'reject', 'material', 'log'],
    missingStableFields: ['actionExecuted', 'safeMessage', 'disabledReason', 'refreshNeeded', 'dataScope', 'reviewerScope', 'auditEvidence'],
    futureBoundary: 'adapter/facade/view model only',
  },
  {
    route: '/audit/job-postings',
    runtimePaths: ['approve', 'reject', 'log'],
    missingStableFields: ['actionExecuted', 'safeMessage', 'disabledReason', 'refreshNeeded', 'dataScope', 'reviewerScope', 'auditEvidence'],
    futureBoundary: 'adapter/facade/view model only',
  },
  {
    route: '/audit/disability-certifications',
    runtimePaths: ['approve', 'reject', 'material', 'log'],
    missingStableFields: ['actionExecuted', 'safeMessage', 'disabledReason', 'refreshNeeded', 'dataScope', 'reviewerScope', 'auditEvidence'],
    futureBoundary: 'adapter/facade/view model only',
  },
] as const;

const leadProductionDeltaMatrix = [
  {
    route: '/leads',
    runtimePaths: ['assign', 'followup', 'complete', 'detailRefresh', 'followRecords', 'operationLogs'],
    missingStableFields: ['actionExecuted', 'safeMessage', 'disabledReason', 'refreshNeeded', 'dataScope', 'reviewerScope', 'auditEvidence'],
    productionGap: 'write actions are runtime, audit-log production closure is still missing',
  },
] as const;

[
  '/audit/company-onboarding',
  '/audit/job-postings',
  '/audit/disability-certifications',
].forEach((route) => {
  const seamEntry = ADMIN_RBAC_VIEW_MODEL_SEAM_MATRIX.find((item) => item.route === route);

  if (!auditCenterProductionDeltaMatrix.some((item) => item.route === route)) {
    throw new Error(`Audit production delta matrix missing route: ${route}`);
  }

  if (
    !seamEntry?.actionResultInput.includes('AdminActionResultViewModel') ||
    !seamEntry.dataScopeInput.includes('AdminDataScopeActionViewModel') ||
    !seamEntry.auditLogInput.includes('AdminAuditLogEvidenceViewModel')
  ) {
    throw new Error(`Audit route ${route} must keep action/dataScope/auditEvidence view model seam.`);
  }
});

if (!leadProductionDeltaMatrix.some((item) => item.route === '/leads')) {
  throw new Error('Lead production delta matrix must include /leads.');
}

[
  ['company approve runtime', supportSources.companyHook, 'companyOnboardingApi.approve({ reviewId: company.key })'],
  ['company reject runtime', supportSources.companyHook, 'companyOnboardingApi.reject({'],
  ['company log runtime', supportSources.companyHook, 'companyOnboardingApi.logDetail'],
  ['company policy approve', supportSources.companyPolicy, 'canApproveCompany('],
  ['company policy reject', supportSources.companyPolicy, 'canRejectCompany('],
  ['company material runtime', pageSources.companyDetailDrawer, 'businessLicenseFileUrl'],
  ['job approve runtime', pageSources.jobAuditPage, 'await jobAuditApi.approve(job.auditTaskId)'],
  ['job reject runtime', pageSources.jobAuditPage, 'await jobAuditApi.reject(rejectingJob.auditTaskId, values.reason)'],
  ['job log runtime', pageSources.jobAuditPage, 'jobAuditApi.logDetail'],
  ['job safe review copy', supportSources.jobApi, 'getReviewErrorMessage'],
  ['disability approve runtime', pageSources.disabilityAuditPage, 'await disabilityCertificationAuditApi.approve(row.key)'],
  ['disability reject runtime', pageSources.disabilityAuditPage, 'await disabilityCertificationAuditApi.reject(row.key)'],
  ['disability log runtime', pageSources.disabilityAuditPage, 'disabilityCertificationAuditApi.logDetail'],
  ['disability material controlled entry', pageSources.disabilityDisplay, 'AdminSafeMaterialPreview'],
  ['disability material open route', supportSources.materialPreview, '/api/admin/materials/'],
  ['disability safe review copy', supportSources.disabilityApi, 'getSafeDisabilityCertificationAuditErrorMessage'],
  ['disability review state', supportSources.disabilityPolicy, 'getDisabilityCertificationReviewActionState('],
].forEach(([label, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`${label} must stay in the documented production delta matrix: ${requiredToken}`);
  }
});

[
  ['lead assign runtime', pageSources.leadsPage, 'leadPoolApi.assign'],
  ['lead follow runtime', pageSources.leadsPage, 'leadPoolApi.followup'],
  ['lead complete runtime', pageSources.leadsPage, 'leadPoolApi.complete'],
  ['lead action result source', pageSources.leadsPage, 'const updatedLead = await action()'],
  ['lead success after adapter result', pageSources.leadsPage, 'messageApi.success(successMessage)'],
  ['lead refresh after action', pageSources.leadsPage, 'await refreshAfterAction(updatedLead)'],
  ['lead failure returns null', pageSources.leadsPage, 'return null'],
  ['lead action failure safe copy', pageSources.leadsPage, 'messageApi.error(getSafeLeadPoolActionErrorMessage(error))'],
  ['lead refresh failure safe copy', pageSources.leadsPage, "getSafeLeadPoolReadErrorMessage(error, '详情刷新失败，请稍后重试')"],
  ['lead adapter mapper', supportSources.leadActionApi, 'return mapApplicationLeadForDisplay(assertApplicationLeadDetail(data));'],
  ['lead safe action policy', supportSources.leadPolicy, 'getSafeLeadPoolActionErrorMessage'],
  ['lead operation logs placeholder', pageSources.leadDetailPanel, '操作日志占位'],
  ['lead operation logs missing API copy', pageSources.leadDetailPanel, '等待真实 API 返回操作日志'],
].forEach(([label, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`${label} must stay in lead production delta matrix: ${requiredToken}`);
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
  'raw backend',
  'rawBackendError',
  'diagnostics',
  'policySource',
  'permissionSource',
  'realPermissionSource',
  'statusCode',
  'runtimeEnforced',
  'productionReady',
  'preflight',
  'blockerCounts',
  'gapMatrix',
  'internalRoleMap',
  'permissions.includes',
  'session.permissions',
  'roles.includes',
].forEach((forbiddenToken) => {
  Object.entries(protectedPageSources).forEach(([label, source]) => {
    if (source.includes(forbiddenToken)) {
      throw new Error(`${label} must not directly consume production readiness raw fields: ${forbiddenToken}`);
    }
  });
});

[
  'actionExecuted',
  'safeMessage',
  'disabledReason',
  'refreshNeeded',
  'dataScope',
  'reviewerScope',
  'auditEvidence',
  'adapter/facade/view model',
].forEach((requiredToken) => {
  const guardText = [
    supportSources.actionConsumptionGuard,
    supportSources.runtimeSmokeGuard,
    supportSources.productionReadinessGuard,
    JSON.stringify(auditCenterProductionDeltaMatrix),
    JSON.stringify(leadProductionDeltaMatrix),
  ].join('\n');

  if (!guardText.includes(requiredToken)) {
    throw new Error(`Production delta guard family must document future field boundary: ${requiredToken}`);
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
    supportSources.runtimeSmokeGuard,
    JSON.stringify(leadProductionDeltaMatrix),
  ].join('\n');

  if (!guardText.includes(requiredToken)) {
    throw new Error(`Lead production delta must preserve audit-log gap: ${requiredToken}`);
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
      throw new Error(`${label} must not overstate production readiness delta: ${forbiddenCopy}`);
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
    throw new Error(`${label} must keep production readiness delta boundary: ${requiredToken}`);
  }
});
