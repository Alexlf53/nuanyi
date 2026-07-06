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
  jobAuditPage: 'src/features/platform-pages/audit/job-audit-page.tsx',
  jobAuditTable: 'src/features/platform-pages/audit/job-audit-table.tsx',
  disabilityAuditPage: 'src/features/platform-pages/audit/disability-certification-audit-page.tsx',
  disabilityDisplay: 'src/features/platform-pages/audit/disability-certification-audit-display.tsx',
  leadsPage: 'src/features/platform-pages/leads/leads-page.tsx',
  leadDetailPanel: 'src/features/platform-pages/leads/lead-pool-detail-panel.tsx',
  settingsLogsPage: 'src/features/platform-pages/settings/logs-page.tsx',
  settingsConfigsPage: 'src/features/platform-pages/settings/configs-page.tsx',
  riskPage: 'src/features/platform-pages/risk/risk-page.tsx',
} as const;

const supportSourceFiles = {
  seam: 'src/features/platform-pages/shared/admin-rbac-viewmodel-seams.ts',
  companyHook: 'src/features/platform-pages/audit/use-company-onboarding-audit.ts',
  companyApi: 'src/features/platform-pages/audit/company-onboarding-api.ts',
  jobApi: 'src/features/platform-pages/audit/job-audit-api.ts',
  disabilityApi: 'src/features/platform-pages/audit/disability-certification-audit-api.ts',
  disabilityPolicy: 'src/features/platform-pages/audit/disability-certification-audit-policy.ts',
  leadActionApi: 'src/features/platform-pages/leads/lead-pool-action-api.ts',
  leadPolicy: 'src/features/platform-pages/leads/lead-pool-policy.ts',
  leadUowGuard: 'src/features/platform-pages/leads/lead-uow-consumption-readiness.typecheck.ts',
  leadSmokeAuditGuard: 'src/features/platform-pages/leads/lead-uow-smoke-audit-gap.typecheck.ts',
  auditConsumptionGuard: 'src/features/platform-pages/shared/admin-rbac-audit-datascope-consumption-pack.typecheck.ts',
} as const;

const pageSources = Object.fromEntries(
  Object.entries(pageSourceFiles).map(([key, file]) => [key, readFileSync(join(projectRoot, file), 'utf8')]),
) as Record<keyof typeof pageSourceFiles, string>;

const supportSources = Object.fromEntries(
  Object.entries(supportSourceFiles).map(([key, file]) => [key, readFileSync(join(projectRoot, file), 'utf8')]),
) as Record<keyof typeof supportSourceFiles, string>;

if (ADMIN_ACTION_RESULT_VIEW_MODEL_DEFAULT !== 'action_result_absent_no_success_no_refresh') {
  throw new Error('Action result view model must not default to successful execution.');
}

const absentActionResult = buildAdminActionResultViewModel();
if (
  absentActionResult.actionExecuted ||
  absentActionResult.refreshNeeded ||
  absentActionResult.safeMessage !== null ||
  absentActionResult.disabledReason !== null
) {
  throw new Error('Absent action result must not show success, refresh, or disabled reason.');
}

const successfulActionResult = buildAdminActionResultViewModel({
  actionExecuted: true,
  refreshNeeded: true,
  safeMessage: '操作已完成',
});
if (!successfulActionResult.actionExecuted || !successfulActionResult.refreshNeeded || successfulActionResult.safeMessage !== '操作已完成') {
  throw new Error('Action result view model must preserve safe actionExecuted/safeMessage/refreshNeeded fields.');
}

const adminActionResultConsumptionMatrix = [
  {
    route: '/audit/company-onboarding',
    actions: ['approve', 'reject', 'materialView', 'logRefresh'],
    adapterBoundary: 'companyOnboardingApi.approve/reject/logDetail + AdminActionResultViewModel',
    pageBoundary: 'page consumes canApprove/canReject, safeMessage, disabledReason, refreshNeeded',
  },
  {
    route: '/audit/job-postings',
    actions: ['approve', 'reject', 'logRefresh'],
    adapterBoundary: 'jobAuditApi.approve/reject/logDetail + AdminActionResultViewModel',
    pageBoundary: 'page consumes canApprove/canReject, safeMessage, disabledReason, refreshNeeded',
  },
  {
    route: '/audit/disability-certifications',
    actions: ['approve', 'reject', 'materialView', 'logRefresh'],
    adapterBoundary: 'disabilityCertificationAuditApi.approve/reject/logDetail + AdminActionResultViewModel',
    pageBoundary: 'page consumes review action state, safeMessage, disabledReason, refreshNeeded',
  },
  {
    route: '/leads',
    actions: ['assign', 'followup', 'complete', 'detailRefresh', 'followRecords'],
    adapterBoundary: 'leadPoolApi.assign/followup/complete/detail + AdminActionResultViewModel',
    pageBoundary: 'page consumes action result, refreshAfterAction, safeMessage, disabledReason',
  },
] as const;

[
  '/audit/company-onboarding',
  '/audit/job-postings',
  '/audit/disability-certifications',
  '/leads',
].forEach((route) => {
  if (!adminActionResultConsumptionMatrix.some((item) => item.route === route)) {
    throw new Error(`Action result consumption matrix is missing route: ${route}`);
  }

  if (!ADMIN_RBAC_VIEW_MODEL_SEAM_MATRIX.some((item) => item.route === route && item.actionResultInput === 'action result -> AdminActionResultViewModel')) {
    throw new Error(`RBAC view model seam matrix must include action result input for ${route}.`);
  }
});

[
  ['company approve hook', supportSources.companyHook, 'companyOnboardingApi.approve({ reviewId: company.key })'],
  ['company reject hook', supportSources.companyHook, 'companyOnboardingApi.reject({'],
  ['company log hook', supportSources.companyHook, 'companyOnboardingApi.logDetail'],
  ['company API approve', supportSources.companyApi, 'approve(payload: CompanyOnboardingApprovePayload): Promise<CompanyOnboardingMutationResult>'],
  ['company API reject', supportSources.companyApi, 'reject(payload: CompanyOnboardingRejectPayload): Promise<CompanyOnboardingMutationResult>'],
  ['company material view', pageSources.companyDetailDrawer, 'businessLicenseFileUrl'],
  ['job approve page', pageSources.jobAuditPage, 'await jobAuditApi.approve(job.auditTaskId)'],
  ['job reject page', pageSources.jobAuditPage, 'await jobAuditApi.reject(rejectingJob.auditTaskId, values.reason)'],
  ['job log page', pageSources.jobAuditPage, 'jobAuditApi.logDetail'],
  ['job API approve', supportSources.jobApi, 'async approve(auditTaskId: string)'],
  ['job API reject', supportSources.jobApi, 'async reject(auditTaskId: string, rejectReason: string)'],
  ['disability approve page', pageSources.disabilityAuditPage, "runReviewAction(row, 'approve')"],
  ['disability reject page', pageSources.disabilityAuditPage, "runReviewAction(row, 'reject')"],
  ['disability safe error page', pageSources.disabilityAuditPage, 'getSafeDisabilityCertificationAuditErrorMessage(error'],
  ['disability material display', pageSources.disabilityDisplay, 'AdminSafeMaterialPreview'],
  ['disability API approve', supportSources.disabilityApi, 'async approve(certificationId)'],
  ['disability API reject', supportSources.disabilityApi, 'async reject(certificationId)'],
  ['disability policy', supportSources.disabilityPolicy, 'getDisabilityCertificationReviewActionState('],
].forEach(([label, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`${label} must keep audit action result consumption boundary: ${requiredToken}`);
  }
});

[
  ['lead assign page', pageSources.leadsPage, 'leadPoolApi.assign'],
  ['lead follow page', pageSources.leadsPage, 'leadPoolApi.followup'],
  ['lead complete page', pageSources.leadsPage, 'leadPoolApi.complete'],
  ['lead action result', pageSources.leadsPage, 'const updatedLead = await action()'],
  ['lead refresh after action', pageSources.leadsPage, 'await refreshAfterAction(updatedLead)'],
  ['lead detail refresh', pageSources.leadsPage, 'await refreshDetail(updatedLead.leadId, updatedLead)'],
  ['lead safe action error', pageSources.leadsPage, 'messageApi.error(getSafeLeadPoolActionErrorMessage(error))'],
  ['lead safe refresh error', pageSources.leadsPage, "getSafeLeadPoolReadErrorMessage(error, '详情刷新失败，请稍后重试')"],
  ['lead adapter mapper', supportSources.leadActionApi, 'return mapApplicationLeadForDisplay(assertApplicationLeadDetail(data));'],
  ['lead safe action copy', supportSources.leadPolicy, 'getSafeLeadPoolActionErrorMessage'],
  ['lead follow records placeholder', pageSources.leadDetailPanel, '跟进记录占位'],
  ['lead operation logs placeholder', pageSources.leadDetailPanel, '操作日志占位'],
  ['lead follow records empty', pageSources.leadDetailPanel, '等待真实 API 返回跟进记录'],
  ['lead operation logs empty', pageSources.leadDetailPanel, '等待真实 API 返回操作日志'],
].forEach(([label, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`${label} must keep lead action result consumption boundary: ${requiredToken}`);
  }
});

const guardedPageSources = {
  companyAuditPage: pageSources.companyAuditPage,
  companyAuditTable: pageSources.companyAuditTable,
  companyDetailDrawer: pageSources.companyDetailDrawer,
  jobAuditPage: pageSources.jobAuditPage,
  jobAuditTable: pageSources.jobAuditTable,
  disabilityAuditPage: pageSources.disabilityAuditPage,
  leadsPage: pageSources.leadsPage,
  leadDetailPanel: pageSources.leadDetailPanel,
} as const;

[
  'policySource',
  'permissionSource',
  'dataScope',
  'reviewerScope',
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
].forEach((forbiddenToken) => {
  Object.entries(guardedPageSources).forEach(([label, source]) => {
    if (source.includes(forbiddenToken)) {
      throw new Error(`${label} must consume action result through adapter/facade view model only: ${forbiddenToken}`);
    }
  });
});

[
  '写动作 smoke 不等于真实审计日志生产闭环',
  '不等于真实审计日志生产闭环',
  'operationLogs',
  '等待真实 API 返回操作日志',
].forEach((requiredToken) => {
  const guardText = [
    supportSources.leadSmokeAuditGuard,
    supportSources.auditConsumptionGuard,
  ].join('\n');

  if (!guardText.includes(requiredToken)) {
    throw new Error(`Action result guard must preserve audit-log production gap: ${requiredToken}`);
  }
});

[
  '生产审计日志已完成',
  '审计日志生产闭环',
  '生产配置中心已完成',
  '风控闭环已完成',
].forEach((forbiddenCopy) => {
  [
    ['settings logs page', pageSources.settingsLogsPage],
    ['settings configs page', pageSources.settingsConfigsPage],
    ['risk page', pageSources.riskPage],
  ].forEach(([label, source]) => {
    if (source.includes(forbiddenCopy)) {
      throw new Error(`${label} must not overstate production boundary: ${forbiddenCopy}`);
    }
  });
});
