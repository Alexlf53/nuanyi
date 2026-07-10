import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  LEAD_POOL_ACTION_REAL_API_POLICY,
  LEAD_POOL_RBAC_FORBIDDEN_ACTION_COPY,
  LeadPoolApiError,
  getSafeLeadPoolActionErrorMessage,
  leadPoolActionEndpoints,
  leadPoolActionMatrix,
  leadPoolWorkflowStatuses,
} from './lead-pool-api';

const projectRoot = process.cwd();

const sourceFiles = {
  leadsPage: 'src/features/platform-pages/leads/leads-page.tsx',
  actionApi: 'src/features/platform-pages/leads/lead-pool-action-api.ts',
  actionRenderer: 'src/features/platform-pages/leads/lead-pool-action-renderer.tsx',
  actionDialogs: 'src/features/platform-pages/leads/lead-pool-action-dialogs.tsx',
  contract: 'src/features/platform-pages/leads/lead-pool-contract.ts',
  meta: 'src/features/platform-pages/leads/lead-pool-meta.ts',
  policy: 'src/features/platform-pages/leads/lead-pool-policy.ts',
  mapper: 'src/features/platform-pages/leads/lead-pool-mapper.ts',
  moduleMatrixGuard: 'scripts/source-guards/admin-mvp-module-status-matrix.typecheck.ts',
} as const;

const sources = Object.fromEntries(
  Object.entries(sourceFiles).map(([key, file]) => [key, readFileSync(join(projectRoot, file), 'utf8')]),
) as Record<keyof typeof sourceFiles, string>;

const expectedActionEndpoints = {
  assign: 'POST /api/v1/admin/application-leads/:leadId/assign',
  followup: 'POST /api/v1/admin/application-leads/:leadId/follow-records',
  complete: 'POST /api/v1/admin/application-leads/:leadId/complete',
  overrideStatus: 'POST /api/v1/admin/application-leads/:leadId/override-status',
} as const;

Object.entries(expectedActionEndpoints).forEach(([action, endpoint]) => {
  if (leadPoolActionEndpoints[action as keyof typeof expectedActionEndpoints] !== endpoint) {
    throw new Error(`Lead pool ${action} action must stay wired to the real API write endpoint.`);
  }
});

if (LEAD_POOL_ACTION_REAL_API_POLICY.source !== 'api') {
  throw new Error('Lead pool write action policy must keep real API as the default source.');
}

if (LEAD_POOL_ACTION_REAL_API_POLICY.refreshDetailSourceOfTruth !== 'backend_detail_after_refresh') {
  throw new Error('Lead pool write actions must keep refreshed backend detail as source of truth in API mode.');
}

[
  'pending_assignment',
  'pending_follow',
  'following',
  'completed',
].forEach((status) => {
  if (!leadPoolWorkflowStatuses.includes(status as never)) {
    throw new Error(`Lead pool workflow status must keep the four-state MVP model: ${status}`);
  }
});

if (leadPoolWorkflowStatuses.length !== 4) {
  throw new Error('Lead pool write action readiness must not add a new main lead status.');
}

const expectedActionMatrix = {
  pending_assignment: ['assign', 'overrideStatus', 'view'],
  pending_follow: ['reassign', 'followup', 'overrideStatus', 'view'],
  following: ['followup', 'complete', 'overrideStatus', 'view'],
  completed: ['overrideStatus', 'view'],
} as const;

Object.entries(expectedActionMatrix).forEach(([status, expectedActions]) => {
  const actualActions = leadPoolActionMatrix[status as keyof typeof expectedActionMatrix];

  if (actualActions.join('|') !== expectedActions.join('|')) {
    throw new Error(`Lead pool action matrix must keep ${status} actions behind policy/view model.`);
  }
});

[
  ['assign endpoint path', sources.actionApi, "buildLeadPoolActionPath('assign', payload.leadId)"],
  ['followup endpoint path', sources.actionApi, "buildLeadPoolActionPath('followup', payload.leadId)"],
  ['complete endpoint path', sources.actionApi, "buildLeadPoolActionPath('complete', payload.leadId)"],
  ['override status endpoint path', sources.actionApi, "buildLeadPoolActionPath('overrideStatus', payload.leadId)"],
  ['assign request body', sources.actionApi, 'assignedTo: payload.assignedTo'],
  ['followup request body', sources.actionApi, 'contactTarget: payload.contactTarget ??'],
  ['followup note body', sources.actionApi, 'note: payload.note'],
  ['complete request body', sources.actionApi, 'completionReason: payload.reason'],
  ['override status request body', sources.actionApi, 'applicationStatus: payload.applicationStatus'],
  ['action result mapper', sources.actionApi, 'return mapApplicationLeadForDisplay(assertApplicationLeadDetail(data));'],
  ['action detail assertion', sources.actionApi, 'assertApplicationLeadDetail'],
].forEach(([label, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`Lead pool write action adapter must keep ${label}: ${requiredToken}`);
  }
});

[
  ['runLeadAction wrapper', 'const runLeadAction = async'],
  ['submitting gate', 'if (isActionSubmitting)'],
  ['submitting start', 'setIsActionSubmitting(true)'],
  ['success result', 'const updatedLead = await action()'],
  ['safe error copy', 'messageApi.error(getSafeLeadPoolActionErrorMessage(error))'],
  ['submitting reset', 'setIsActionSubmitting(false)'],
  ['list refresh', 'await loadRows(submittedQuery)'],
  ['detail refresh', 'await refreshDetail(updatedLead.leadId, updatedLead)'],
  ['assign adapter call', 'leadPoolApi.assign'],
  ['followup adapter call', 'leadPoolApi.followup'],
  ['complete adapter call', 'leadPoolApi.complete'],
  ['override status adapter call', 'leadPoolApi.overrideStatus'],
].forEach(([label, requiredToken]) => {
  if (!sources.leadsPage.includes(requiredToken)) {
    throw new Error(`Lead pool page must consume write action result through adapter/facade: ${label}`);
  }
});

[
  'messageApi.error(error',
  'messageApi.error(String(',
  'messageApi.error(error?.message',
  'messageApi.error((error',
  'messageApi.error(raw',
  'statusCode',
  '401',
  '403',
  'diagnostics',
  'gapMatrix',
  'internalRoleMap',
  'runtimeEnforced',
  'permissionCode',
  'PermissionCode',
  'roleName',
  'session.permissions',
  'permissions.includes',
  'availableActions',
  'disabledReason',
].forEach((forbiddenToken) => {
  if (sources.leadsPage.includes(forbiddenToken)) {
    throw new Error(`Lead pool page must not derive write action UI/errors from raw diagnostics or backend details: ${forbiddenToken}`);
  }
});

[
  ['action renderer permission facade', sources.actionRenderer, 'canUseLeadActionPermission(action, permissionSession)'],
  ['action renderer state matrix', sources.actionRenderer, 'leadPoolActionMatrix[row.leadStatus].filter'],
  ['action renderer override branch', sources.actionRenderer, "if (action === 'overrideStatus')"],
  ['action renderer submitting disabled', sources.actionRenderer, 'disabled={isSubmitting}'],
  ['action dialogs submitting loading', sources.actionDialogs, 'confirmLoading={isSubmitting}'],
  ['action dialogs cancel disabled', sources.actionDialogs, 'cancelButtonProps={{ disabled: isSubmitting }}'],
  ['completion note boundary', sources.actionDialogs, '完单仅需选择原因，备注无需填写。'],
  ['override status modal title', sources.actionDialogs, 'title="代录状态"'],
].forEach(([label, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`Lead pool write action UI must keep ${label}: ${requiredToken}`);
  }
});

[
  ['contract adapter result', sources.contract, 'followup(payload: LeadPoolFollowupPayload): Promise<LeadPoolDetail>'],
  ['contract complete result', sources.contract, 'complete(payload: LeadPoolCompletePayload): Promise<LeadPoolDetail>'],
  ['contract assign result', sources.contract, 'assign(payload: LeadPoolAssignPayload): Promise<LeadPoolDetail>'],
  ['contract override status result', sources.contract, 'overrideStatus(payload: LeadPoolOverrideStatusPayload): Promise<LeadPoolDetail>'],
  ['completion reason field', sources.contract, 'completionReason?: string'],
  ['mapper completion reason field', sources.mapper, 'completionReason: lead.completionReason'],
].forEach(([label, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`Lead pool write action view model boundary must keep ${label}: ${requiredToken}`);
  }
});

[
  'completed_reason',
  'completion_status',
  'completed_success',
  'closed_by_reason',
].forEach((forbiddenToken) => {
  if (sources.meta.includes(forbiddenToken) || sources.contract.includes(forbiddenToken) || sources.mapper.includes(forbiddenToken)) {
    throw new Error(`Lead pool completion reason must stay a field, not a main workflow status: ${forbiddenToken}`);
  }
});

[
  '不等于投递/面试完整闭环',
  '/settings/logs',
  '/settings/configs',
  '/risk',
  '页面壳/占位',
  '不代表生产配置中心',
  '暂不代表真实风险复核数据',
].forEach((requiredToken) => {
  if (!sources.moduleMatrixGuard.includes(requiredToken)) {
    throw new Error(`Lead write action progress must not overstate platform MVP module status: ${requiredToken}`);
  }
});

if (
  getSafeLeadPoolActionErrorMessage(new LeadPoolApiError('AUTH_PERMISSION_DENIED platform:lead:complete session.permissions', 403)) !==
  LEAD_POOL_RBAC_FORBIDDEN_ACTION_COPY
) {
  throw new Error('Lead write action 403 errors must stay safe and hide permission/session internals.');
}
