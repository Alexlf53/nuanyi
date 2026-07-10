import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  LEAD_POOL_ACTION_REAL_API_POLICY,
  LEAD_POOL_RBAC_FORBIDDEN_ACTION_COPY,
  LeadPoolApiError,
  getSafeLeadPoolActionErrorMessage,
  getSafeLeadPoolReadErrorMessage,
  leadPoolActionEndpoints,
  leadPoolActionMatrix,
  leadPoolWorkflowStatuses,
} from './lead-pool-api';

const projectRoot = process.cwd();

const sourceFiles = {
  leadsPage: 'src/features/platform-pages/leads/leads-page.tsx',
  actionApi: 'src/features/platform-pages/leads/lead-pool-action-api.ts',
  actionConsumptionGuard: 'src/features/platform-pages/leads/lead-write-action-consumption.typecheck.ts',
  contract: 'src/features/platform-pages/leads/lead-pool-contract.ts',
  mapper: 'src/features/platform-pages/leads/lead-pool-mapper.ts',
  meta: 'src/features/platform-pages/leads/lead-pool-meta.ts',
  policy: 'src/features/platform-pages/leads/lead-pool-policy.ts',
  moduleStatusMatrix: 'scripts/source-guards/admin-mvp-module-status-matrix.typecheck.ts',
  rbacReadinessGuard: 'src/features/platform-pages/shared/admin-rbac-consumption-readiness.typecheck.ts',
} as const;

const sources = Object.fromEntries(
  Object.entries(sourceFiles).map(([key, file]) => [key, readFileSync(join(projectRoot, file), 'utf8')]),
) as Record<keyof typeof sourceFiles, string>;

const leadActionUowReadinessBoundary = {
  expectedApiResult: 'ApplicationLeadDto -> LeadPoolDetail',
  successRefreshPolicy: 'action result + list refresh + detail refresh',
  refreshFailureCopy: '详情刷新失败，请稍后重试',
  degradedCopyBoundary: 'safe Chinese helper only',
  futureFields: ['actionResult', 'degraded', 'readiness', 'disabledReason', 'dataScope'],
} as const;

if (LEAD_POOL_ACTION_REAL_API_POLICY.source !== 'api') {
  throw new Error('Lead UOW readiness must keep real API write actions as the default source.');
}

if (LEAD_POOL_ACTION_REAL_API_POLICY.refreshDetailSourceOfTruth !== 'backend_detail_after_refresh') {
  throw new Error('Lead UOW readiness must keep backend detail refresh as API-mode source of truth.');
}

[
  ['assign endpoint', leadPoolActionEndpoints.assign, 'POST /api/v1/admin/application-leads/:leadId/assign'],
  ['follow endpoint', leadPoolActionEndpoints.followup, 'POST /api/v1/admin/application-leads/:leadId/follow-records'],
  ['complete endpoint', leadPoolActionEndpoints.complete, 'POST /api/v1/admin/application-leads/:leadId/complete'],
  ['override status endpoint', leadPoolActionEndpoints.overrideStatus, 'POST /api/v1/admin/application-leads/:leadId/override-status'],
].forEach(([label, actual, expected]) => {
  if (actual !== expected) {
    throw new Error(`Lead UOW readiness must keep ${label}: ${expected}`);
  }
});

[
  ['action api mapper', sources.actionApi, 'return mapApplicationLeadForDisplay(assertApplicationLeadDetail(data));'],
  ['action api assertion', sources.actionApi, 'assertApplicationLeadDetail'],
  ['action api safe bad shape', sources.actionApi, "throw new LeadPoolApiError('接口响应格式错误', 502)"],
  ['contract action result', sources.contract, 'assign(payload: LeadPoolAssignPayload): Promise<LeadPoolDetail>'],
  ['contract follow result', sources.contract, 'followup(payload: LeadPoolFollowupPayload): Promise<LeadPoolDetail>'],
  ['contract complete result', sources.contract, 'complete(payload: LeadPoolCompletePayload): Promise<LeadPoolDetail>'],
  ['contract override status result', sources.contract, 'overrideStatus(payload: LeadPoolOverrideStatusPayload): Promise<LeadPoolDetail>'],
  ['mapper status normalization', sources.mapper, 'toLeadStatus'],
  ['mapper completion reason field', sources.mapper, 'completionReason: lead.completionReason'],
].forEach(([label, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`Lead UOW action result must stay in adapter/view model boundary: ${label}`);
  }
});

[
  ['run action wrapper', sources.leadsPage, 'const runLeadAction = async'],
  ['submitting guard', sources.leadsPage, 'if (isActionSubmitting)'],
  ['submitting start', sources.leadsPage, 'setIsActionSubmitting(true)'],
  ['action result consumption', sources.leadsPage, 'const updatedLead = await action()'],
  ['success refresh', sources.leadsPage, 'await refreshAfterAction(updatedLead)'],
  ['list reread', sources.leadsPage, 'await loadRows(submittedQuery)'],
  ['detail reread', sources.leadsPage, 'await refreshDetail(updatedLead.leadId, updatedLead)'],
  ['refresh failure safe copy', sources.leadsPage, "getSafeLeadPoolReadErrorMessage(error, '详情刷新失败，请稍后重试')"],
  ['action error safe copy', sources.leadsPage, 'messageApi.error(getSafeLeadPoolActionErrorMessage(error))'],
  ['override status submit', sources.leadsPage, 'const submitOverrideStatus = async'],
  ['override status adapter call', sources.leadsPage, 'leadPoolApi.overrideStatus'],
  ['submitting reset', sources.leadsPage, 'setIsActionSubmitting(false)'],
].forEach(([label, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`Lead page must keep UOW refresh/error/submitting boundary: ${label}`);
  }
});

[
  'statusCode',
  'permissionCode',
  'PermissionCode',
  'diagnostics',
  'gapMatrix',
  'RBAC',
  'dataScope',
  'reviewerScope',
  'internalRoleMap',
  'runtimeEnforced',
  'availableActions',
  'disabledReason',
  'session.permissions',
  'permissions.includes',
  'roleName',
  'raw backend',
].forEach((forbiddenToken) => {
  if (sources.leadsPage.includes(forbiddenToken)) {
    throw new Error(`Lead page must not derive UOW UI from diagnostics/RBAC/raw backend details: ${forbiddenToken}`);
  }
});

[
  'pending_assignment',
  'pending_follow',
  'following',
  'completed',
].forEach((status) => {
  if (!leadPoolWorkflowStatuses.includes(status as never)) {
    throw new Error(`Lead UOW readiness must keep four-state lead workflow: ${status}`);
  }
});

if (leadPoolWorkflowStatuses.length !== 4) {
  throw new Error('Lead UOW readiness must not add workflow statuses before shared-kernel/API contract lands.');
}

[
  ['pending assignment actions', leadPoolActionMatrix.pending_assignment, ['assign', 'overrideStatus', 'view']],
  ['pending follow actions', leadPoolActionMatrix.pending_follow, ['reassign', 'followup', 'overrideStatus', 'view']],
  ['following actions', leadPoolActionMatrix.following, ['followup', 'complete', 'overrideStatus', 'view']],
  ['completed actions', leadPoolActionMatrix.completed, ['overrideStatus', 'view']],
].forEach(([label, actual, expected]) => {
  if ((actual as readonly string[]).join('|') !== (expected as readonly string[]).join('|')) {
    throw new Error(`Lead UOW readiness must keep existing action matrix: ${label}`);
  }
});

[
  'completionReason?: string',
  'completionReason: lead.completionReason',
  '完单原因',
].forEach((requiredToken) => {
  if (
    !sources.contract.includes(requiredToken) &&
    !sources.mapper.includes(requiredToken) &&
    !sources.leadsPage.includes(requiredToken)
  ) {
    throw new Error(`Lead UOW readiness must keep completion reason as a field: ${requiredToken}`);
  }
});

[
  'completed_reason',
  'completion_status',
  'completed_success',
  'closed_by_reason',
  'followup_completed',
].forEach((forbiddenToken) => {
  if (sources.contract.includes(forbiddenToken) || sources.mapper.includes(forbiddenToken) || sources.meta.includes(forbiddenToken)) {
    throw new Error(`Lead UOW readiness must not split completion reason into a workflow status: ${forbiddenToken}`);
  }
});

[
  '不等于投递/面试完整闭环',
  '页面壳/占位',
  '/settings/logs',
  '/settings/configs',
  '/risk',
].forEach((requiredToken) => {
  if (!sources.moduleStatusMatrix.includes(requiredToken)) {
    throw new Error(`Lead UOW readiness must keep module status debt boundary: ${requiredToken}`);
  }
});

[
  'availableActions',
  'disabledReason',
  'dataScope',
  'diagnostics',
  'gapMatrix',
].forEach((requiredGuardToken) => {
  if (!sources.rbacReadinessGuard.includes(requiredGuardToken)) {
    throw new Error(`Lead UOW readiness must keep RBAC/data scope fields guarded outside page TSX: ${requiredGuardToken}`);
  }
});

[
  'action result',
  'disabledReason',
  'safe Chinese helper',
  'Lead pool page must not derive write action UI/errors from raw diagnostics or backend details',
].forEach((requiredGuardToken) => {
  if (!sources.actionConsumptionGuard.includes(requiredGuardToken)) {
    throw new Error(`Lead UOW readiness must build on write action consumption guard: ${requiredGuardToken}`);
  }
});

if (getSafeLeadPoolActionErrorMessage(new LeadPoolApiError('AUTH_PERMISSION_DENIED permissionCode dataScope', 403)) !== LEAD_POOL_RBAC_FORBIDDEN_ACTION_COPY) {
  throw new Error('Lead UOW 403 must stay mapped to safe Chinese copy.');
}

if (getSafeLeadPoolReadErrorMessage(new LeadPoolApiError('raw detail refresh failed', 500), leadActionUowReadinessBoundary.refreshFailureCopy) !== leadActionUowReadinessBoundary.refreshFailureCopy) {
  throw new Error('Lead UOW refresh failures must keep safe Chinese fallback copy.');
}
