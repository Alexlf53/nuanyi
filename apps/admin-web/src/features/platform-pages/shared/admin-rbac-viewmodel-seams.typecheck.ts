import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  ADMIN_AUDIT_LOG_EVIDENCE_VIEW_MODEL_DEFAULT,
  ADMIN_ACTION_RESULT_VIEW_MODEL_DEFAULT,
  ADMIN_DATASCOPE_ACTION_VIEW_MODEL_DEFAULT,
  ADMIN_REAL_ACTION_RESULT_VIEW_MODEL_DEFAULT,
  ADMIN_RBAC_VIEW_MODEL_SEAM_MATRIX,
  buildAdminActionResultViewModel,
  buildAdminAuditLogEvidenceViewModel,
  buildAdminDataScopeActionViewModel,
  buildAdminRealActionResultViewModel,
} from './admin-rbac-viewmodel-seams';

const projectRoot = process.cwd();

const pageSourceFiles = {
  companyAuditPage: 'src/features/platform-pages/audit/audit-page.tsx',
  companyAuditTable: 'src/features/platform-pages/audit/company-audit-table.tsx',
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
  seam: 'src/features/platform-pages/shared/admin-rbac-viewmodel-seams.ts',
  auditConsumptionGuard: 'src/features/platform-pages/shared/admin-rbac-audit-datascope-consumption-pack.typecheck.ts',
  actionDataScopeGuard: 'src/features/platform-pages/shared/admin-rbac-action-datascope-smoke-pack.typecheck.ts',
  permissionFacade: 'src/features/platform-pages/shared/admin-permission-facade.ts',
  companyPolicy: 'src/features/platform-pages/audit/audit.model.tsx',
  jobPolicy: 'src/features/platform-pages/audit/job-audit-api.ts',
  disabilityPolicy: 'src/features/platform-pages/audit/disability-certification-audit-policy.ts',
  leadPolicy: 'src/features/platform-pages/leads/lead-pool-policy.ts',
} as const;

const pageSources = Object.fromEntries(
  Object.entries(pageSourceFiles).map(([key, file]) => [key, readFileSync(join(projectRoot, file), 'utf8')]),
) as Record<keyof typeof pageSourceFiles, string>;

const supportSources = Object.fromEntries(
  Object.entries(supportSourceFiles).map(([key, file]) => [key, readFileSync(join(projectRoot, file), 'utf8')]),
) as Record<keyof typeof supportSourceFiles, string>;

if (ADMIN_AUDIT_LOG_EVIDENCE_VIEW_MODEL_DEFAULT !== 'audit_log_evidence_absent_safe_display_only') {
  throw new Error('Admin audit-log evidence seam must keep safe display-only default before foundation audit-log lands.');
}

if (ADMIN_DATASCOPE_ACTION_VIEW_MODEL_DEFAULT !== 'datascope_absent_keep_current_ui_behavior') {
  throw new Error('Admin dataScope seam must keep current UI behavior before real data scope lands.');
}

if (ADMIN_ACTION_RESULT_VIEW_MODEL_DEFAULT !== 'action_result_absent_no_success_no_refresh') {
  throw new Error('Admin action result seam must not invent action success or refresh before API action result lands.');
}

if (ADMIN_REAL_ACTION_RESULT_VIEW_MODEL_DEFAULT !== 'real_action_result_absent_no_success_no_refresh_no_audit_evidence') {
  throw new Error('Admin real action result seam must not invent action success, refresh, or audit evidence before API lands.');
}

const emptyAuditEvidence = buildAdminAuditLogEvidenceViewModel();
if (
  emptyAuditEvidence.evidenceId !== null ||
  emptyAuditEvidence.safeActorLabel !== null ||
  emptyAuditEvidence.safeOperationLabel !== null ||
  emptyAuditEvidence.safeSummary !== null ||
  emptyAuditEvidence.safeTimeLabel !== null
) {
  throw new Error('Admin audit-log evidence seam must not invent audit evidence when input is absent.');
}

const mappedAuditEvidence = buildAdminAuditLogEvidenceViewModel({
  evidenceId: 'ev-1',
  safeActorLabel: '审核员',
  safeOperationLabel: '通过审核',
  safeSummary: '安全摘要',
  safeTimeLabel: '今天 10:00',
});
if (
  mappedAuditEvidence.evidenceId !== 'ev-1' ||
  mappedAuditEvidence.safeActorLabel !== '审核员' ||
  mappedAuditEvidence.safeOperationLabel !== '通过审核' ||
  mappedAuditEvidence.safeSummary !== '安全摘要' ||
  mappedAuditEvidence.safeTimeLabel !== '今天 10:00'
) {
  throw new Error('Admin audit-log evidence seam must only expose safe display fields.');
}

const defaultDataScopeAction = buildAdminDataScopeActionViewModel();
if (
  defaultDataScopeAction.canAct !== true ||
  defaultDataScopeAction.canReadScopedRecords !== true ||
  defaultDataScopeAction.disabledReason !== null ||
  defaultDataScopeAction.safeMessage !== null ||
  defaultDataScopeAction.scopeLabel !== null
) {
  throw new Error('Admin dataScope seam must keep current action/list behavior when input is absent.');
}

const defaultActionResult = buildAdminActionResultViewModel();
if (
  defaultActionResult.actionExecuted !== false ||
  defaultActionResult.auditEvidenceSummary !== null ||
  defaultActionResult.disabledReason !== null ||
  defaultActionResult.refreshNeeded !== false ||
  defaultActionResult.safeMessage !== null
) {
  throw new Error('Admin action result seam must keep absent input as no success and no refresh.');
}

const defaultRealActionResult = buildAdminRealActionResultViewModel();
if (
  defaultRealActionResult.actionExecuted !== false ||
  defaultRealActionResult.auditEvidenceSummary !== null ||
  defaultRealActionResult.disabledReason !== null ||
  defaultRealActionResult.refreshNeeded !== false ||
  defaultRealActionResult.safeMessage !== null
) {
  throw new Error('Admin real action result seam must keep absent input as no success, no refresh, and no audit evidence.');
}

const mappedActionResult = buildAdminActionResultViewModel({
  actionExecuted: true,
  auditEvidenceSummary: '审计证据摘要',
  disabledReason: '暂无权限执行该操作，请联系管理员',
  refreshNeeded: true,
  safeMessage: '操作已提交',
});
if (
  mappedActionResult.actionExecuted !== true ||
  mappedActionResult.auditEvidenceSummary !== '审计证据摘要' ||
  mappedActionResult.disabledReason !== '暂无权限执行该操作，请联系管理员' ||
  mappedActionResult.refreshNeeded !== true ||
  mappedActionResult.safeMessage !== '操作已提交'
) {
  throw new Error('Admin action result seam must expose only stable actionExecuted/safeMessage/disabledReason/refreshNeeded/auditEvidenceSummary fields.');
}

const mappedDataScopeAction = buildAdminDataScopeActionViewModel({
  canAct: false,
  canReadScopedRecords: false,
  disabledReason: '暂无权限执行该操作，请联系管理员',
  safeMessage: '仅展示可访问数据',
  scopeLabel: '本人数据',
});
if (
  mappedDataScopeAction.canAct !== false ||
  mappedDataScopeAction.canReadScopedRecords !== false ||
  mappedDataScopeAction.disabledReason !== '暂无权限执行该操作，请联系管理员' ||
  mappedDataScopeAction.safeMessage !== '仅展示可访问数据' ||
  mappedDataScopeAction.scopeLabel !== '本人数据'
) {
  throw new Error('Admin dataScope seam must expose only stable safe view model fields.');
}

[
  '/audit/company-onboarding',
  '/audit/job-postings',
  '/audit/disability-certifications',
  '/leads',
].forEach((route) => {
  if (!ADMIN_RBAC_VIEW_MODEL_SEAM_MATRIX.some((item) => item.route === route)) {
    throw new Error(`Admin RBAC view model seam matrix is missing route: ${route}`);
  }
});

[
  'auditLogEvidence -> AdminAuditLogEvidenceViewModel',
  'dataScope/reviewerScope/actionScope -> AdminDataScopeActionViewModel',
  'action result -> AdminActionResultViewModel',
  'canApproveCompany/canRejectCompany/actionExecuted/disabledReason/safeMessage/refreshNeeded/auditEvidenceSummary',
  'canApproveJob/canRejectJob/actionExecuted/disabledReason/safeMessage/refreshNeeded/auditEvidenceSummary',
  'review action state/actionExecuted/disabledReason/safeMessage/refreshNeeded/auditEvidenceSummary',
  'action result/action matrix/actionExecuted/disabledReason/safeMessage/refreshNeeded/auditEvidenceSummary',
  'buildAdminRealActionResultViewModel',
].forEach((requiredToken) => {
  if (!supportSources.seam.includes(requiredToken)) {
    throw new Error(`Admin RBAC view model seam must document future adapter/facade input matrix: ${requiredToken}`);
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
  leadActionRenderer: pageSources.leadActionRenderer,
  leadDetailPanel: pageSources.leadDetailPanel,
} as const;

[
  'auditLogEvidence',
  'auditLogRaw',
  'rawAuditLog',
  'dataScope',
  'reviewerScope',
  'policySource',
  'permissionSource',
  'permissions.includes',
  'session.permissions',
  'roles.includes',
  'runtimeEnforced',
  'productionReady',
  'statusCode',
  'raw backend',
  'rawBackendError',
].forEach((forbiddenToken) => {
  Object.entries(guardedPageSources).forEach(([label, source]) => {
    if (source.includes(forbiddenToken)) {
      throw new Error(`${label} must consume future audit/dataScope fields through view model seam only: ${forbiddenToken}`);
    }
  });
});

[
  ['company audit policy', supportSources.companyPolicy, 'canApproveCompany('],
  ['company audit policy', supportSources.companyPolicy, 'canRejectCompany('],
  ['job audit policy', supportSources.jobPolicy, 'canApproveJob('],
  ['job audit policy', supportSources.jobPolicy, 'canRejectJob('],
  ['disability audit policy', supportSources.disabilityPolicy, 'getDisabilityCertificationReviewActionState('],
  ['permission facade', supportSources.permissionFacade, 'canUseAuditReviewPermission'],
  ['lead safe action copy', supportSources.leadPolicy, 'getSafeLeadPoolActionErrorMessage'],
].forEach(([label, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`${label} must remain adapter/facade/policy boundary for RBAC view model seams: ${requiredToken}`);
  }
});

[
  'auditLogEvidence',
  'dataScope',
  'reviewerScope',
  'policySource',
  'adapter/view model/facade',
  'settings logs page',
  'settings configs page',
  'risk page',
].forEach((requiredGuardToken) => {
  const guardText = [
    supportSources.auditConsumptionGuard,
    supportSources.actionDataScopeGuard,
  ].join('\n');

  if (!guardText.includes(requiredGuardToken)) {
    throw new Error(`Existing audit/dataScope guards must keep seam boundary token: ${requiredGuardToken}`);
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
      throw new Error(`${label} must not overstate production readiness: ${forbiddenCopy}`);
    }
  });
});
