import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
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
  detailPanel: 'src/features/platform-pages/leads/lead-pool-detail-panel.tsx',
  contract: 'src/features/platform-pages/leads/lead-pool-contract.ts',
  mapper: 'src/features/platform-pages/leads/lead-pool-mapper.ts',
  writeActionGuard: 'src/features/platform-pages/leads/lead-write-action-consumption.typecheck.ts',
  uowGuard: 'src/features/platform-pages/leads/lead-uow-consumption-readiness.typecheck.ts',
  moduleMatrixGuard: 'scripts/source-guards/admin-mvp-module-status-matrix.typecheck.ts',
  leadsRiskSettingsGuard: 'scripts/source-guards/admin-leads-risk-settings.typecheck.ts',
} as const;

const sources = Object.fromEntries(
  Object.entries(sourceFiles).map(([key, file]) => [key, readFileSync(join(projectRoot, file), 'utf8')]),
) as Record<keyof typeof sourceFiles, string>;

const adminLeadWriteActionSmokeChecklist = [
  {
    action: 'assign',
    endpoint: leadPoolActionEndpoints.assign,
    pageToken: 'leadPoolApi.assign',
    adapterToken: 'assignedTo: payload.assignedTo',
    successCopy: '分配成功',
  },
  {
    action: 'followup',
    endpoint: leadPoolActionEndpoints.followup,
    pageToken: 'leadPoolApi.followup',
    adapterToken: 'note: payload.note',
    successCopy: '跟进已记录',
  },
  {
    action: 'complete',
    endpoint: leadPoolActionEndpoints.complete,
    pageToken: 'leadPoolApi.complete',
    adapterToken: 'completionReason: payload.reason',
    successCopy: '已完单',
  },
  {
    action: 'overrideStatus',
    endpoint: leadPoolActionEndpoints.overrideStatus,
    pageToken: 'leadPoolApi.overrideStatus',
    adapterToken: 'applicationStatus: payload.applicationStatus',
    successCopy: '状态已更新',
  },
] as const;

adminLeadWriteActionSmokeChecklist.forEach(({ action, endpoint, pageToken, adapterToken, successCopy }) => {
  if (!endpoint.startsWith('POST /api/v1/admin/application-leads/:leadId/')) {
    throw new Error(`Lead smoke checklist must keep real API write endpoint for ${action}.`);
  }

  if (!sources.leadsPage.includes(pageToken)) {
    throw new Error(`Lead smoke checklist must keep page consuming adapter action for ${action}: ${pageToken}`);
  }

  if (!sources.actionApi.includes(adapterToken)) {
    throw new Error(`Lead smoke checklist must keep adapter request body for ${action}: ${adapterToken}`);
  }

  if (!sources.leadsPage.includes(successCopy)) {
    throw new Error(`Lead smoke checklist must keep safe success copy for ${action}: ${successCopy}`);
  }
});

[
  ['shared action runner', 'const runLeadAction = async'],
  ['duplicate submit guard', 'if (isActionSubmitting)'],
  ['submitting true', 'setIsActionSubmitting(true)'],
  ['safe action error', 'messageApi.error(getSafeLeadPoolActionErrorMessage(error))'],
  ['submitting false', 'setIsActionSubmitting(false)'],
  ['refresh after action', 'await refreshAfterAction(updatedLead)'],
  ['list refresh after action', 'await loadRows(submittedQuery)'],
  ['detail refresh after action', 'await refreshDetail(updatedLead.leadId, updatedLead)'],
  ['detail refresh failure copy', "getSafeLeadPoolReadErrorMessage(error, '详情刷新失败，请稍后重试')"],
].forEach(([label, requiredToken]) => {
  if (!sources.leadsPage.includes(requiredToken)) {
    throw new Error(`Lead smoke guard must keep ${label}: ${requiredToken}`);
  }
});

[
  'messageApi.error(error',
  'messageApi.error(String(',
  'messageApi.error(error?.message',
  'messageApi.error(raw',
  'raw backend',
  'statusCode',
  'diagnostics',
  'runtimeEnforced',
  'permissions',
  'roles',
  'dataScope',
  'availableActions',
  'disabledReason',
  'permissionCode',
].forEach((forbiddenToken) => {
  if (sources.leadsPage.includes(forbiddenToken)) {
    throw new Error(`Lead page must not expose raw/RBAC/UOW diagnostics in write action smoke path: ${forbiddenToken}`);
  }
});

if (getSafeLeadPoolActionErrorMessage(new LeadPoolApiError('AUTH_PERMISSION_DENIED permissions roles dataScope', 403)) !== LEAD_POOL_RBAC_FORBIDDEN_ACTION_COPY) {
  throw new Error('Lead smoke guard must keep 403 write action errors mapped to safe Chinese copy.');
}

if (getSafeLeadPoolReadErrorMessage(new LeadPoolApiError('raw refresh stack', 500), '详情刷新失败，请稍后重试') !== '详情刷新失败，请稍后重试') {
  throw new Error('Lead smoke guard must keep detail refresh failures safe and user-facing.');
}

[
  'pending_assignment',
  'pending_follow',
  'following',
  'completed',
].forEach((status) => {
  if (!leadPoolWorkflowStatuses.includes(status as never)) {
    throw new Error(`Lead smoke guard must keep four-state workflow: ${status}`);
  }
});

if (leadPoolWorkflowStatuses.length !== 4) {
  throw new Error('Lead smoke guard must not add lead workflow states.');
}

[
  ['pending_assignment', leadPoolActionMatrix.pending_assignment, ['assign', 'overrideStatus', 'view']],
  ['pending_follow', leadPoolActionMatrix.pending_follow, ['reassign', 'followup', 'overrideStatus', 'view']],
  ['following', leadPoolActionMatrix.following, ['followup', 'complete', 'overrideStatus', 'view']],
  ['completed', leadPoolActionMatrix.completed, ['overrideStatus', 'view']],
].forEach(([status, actual, expected]) => {
  if ((actual as readonly string[]).join('|') !== (expected as readonly string[]).join('|')) {
    throw new Error(`Lead smoke guard must keep action matrix for ${status}.`);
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
    !sources.detailPanel.includes(requiredToken)
  ) {
    throw new Error(`Lead smoke guard must keep completion reason as a field: ${requiredToken}`);
  }
});

[
  'completed_reason',
  'completion_status',
  'completed_success',
  'closed_by_reason',
].forEach((forbiddenToken) => {
  if (sources.contract.includes(forbiddenToken) || sources.mapper.includes(forbiddenToken)) {
    throw new Error(`Lead smoke guard must not split completion reason into status: ${forbiddenToken}`);
  }
});

[
  '跟进记录',
  '操作日志占位',
  '等待真实 API 返回跟进记录',
  '等待真实 API 返回操作日志',
  'operationLogs',
].forEach((requiredToken) => {
  if (!sources.detailPanel.includes(requiredToken) && !sources.contract.includes(requiredToken) && !sources.mapper.includes(requiredToken)) {
    throw new Error(`Lead smoke guard must keep audit/log gap explicit: ${requiredToken}`);
  }
});

[
  '操作日志页只做展示骨架',
  '不承载业务判断或真实审计查询',
  '/settings/logs',
  '/settings/configs',
  '/risk',
  '页面壳/占位',
  '不代表生产配置中心',
  '暂不代表真实风险复核数据',
].forEach((requiredToken) => {
  if (!sources.moduleMatrixGuard.includes(requiredToken)) {
    throw new Error(`Lead smoke guard must keep settings/risk audit gap boundary: ${requiredToken}`);
  }
});

[
  '操作日志只做展示',
  '不能反向驱动业务状态',
  '日志驱动',
].forEach((requiredToken) => {
  if (!sources.leadsRiskSettingsGuard.includes(requiredToken)) {
    throw new Error(`Lead smoke guard must keep logs page from becoming a production audit loop: ${requiredToken}`);
  }
});

[
  'Lead pool page must consume write action result through adapter/facade',
  'Lead page must keep UOW refresh/error/submitting boundary',
].forEach((requiredGuardToken) => {
  const hasToken =
    sources.writeActionGuard.includes(requiredGuardToken) ||
    sources.uowGuard.includes(requiredGuardToken);

  if (!hasToken) {
    throw new Error(`Lead smoke guard must build on existing write/UOW guards: ${requiredGuardToken}`);
  }
});
