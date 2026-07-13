import {
  LEAD_POOL_ACTION_REAL_API_POLICY,
  LEAD_POOL_API_BASE_PATH,
  LEAD_POOL_DEFAULT_API_SOURCE,
  LEAD_POOL_RBAC_FORBIDDEN_ACTION_COPY,
  LEAD_POOL_RBAC_PERMISSION_DENIED_ERROR_CODE,
  buildApplicationLeadListPath,
  buildLeadPoolActionPath,
  getSafeLeadPoolActionErrorMessage,
  getSafeLeadPoolReadErrorMessage,
  LeadPoolApiError,
  leadPoolActionEndpoints,
  leadPoolApiEndpoints,
  leadPoolApiQueryKeys,
  leadPoolForbiddenApiQueryKeys,
} from './lead-pool-api';
import { readFileSync } from 'node:fs';

const leadsPageSource = readFileSync(new URL('./leads-page.tsx', import.meta.url), 'utf8');
const leadPoolApiClientSource = readFileSync(new URL('./lead-pool-api-client.ts', import.meta.url), 'utf8');
const leadPoolActionApiSource = readFileSync(new URL('./lead-pool-action-api.ts', import.meta.url), 'utf8');

if (LEAD_POOL_DEFAULT_API_SOURCE !== 'api' || LEAD_POOL_API_BASE_PATH !== '/api/v1') {
  throw new Error('Lead pool must default to the shared API data source.');
}

if (LEAD_POOL_ACTION_REAL_API_POLICY.refreshDetailSourceOfTruth !== 'backend_detail_after_refresh') {
  throw new Error('Lead pool actions must use refreshed backend detail as the source of truth.');
}

if (
  leadPoolApiEndpoints.list !== 'GET /admin/application-leads' ||
  leadPoolApiEndpoints.detail !== 'GET /admin/application-leads/:leadId'
) {
  throw new Error('Lead pool list/detail API endpoints drifted.');
}

const expectedApiQueryKeys = [
  'keyword',
  'candidateNameOrMobile',
  'companyName',
  'jobTitle',
  'status',
  'city',
  'submittedFrom',
  'submittedTo',
  'page',
  'pageSize',
] as const;

if (leadPoolApiQueryKeys.join(',') !== expectedApiQueryKeys.join(',')) {
  throw new Error('Lead pool API query keys drifted.');
}

const listPath = buildApplicationLeadListPath('/admin/application-leads', {
  keyword: '王明',
  companyName: '暖益科技',
  jobTitle: '行政文员',
  leadStatus: 'pending_follow',
  city: '上海市',
  dateRange: ['2026-07-01', '2026-07-02'],
  page: 2,
  pageSize: 20,
});
const query = new URLSearchParams(listPath.split('?')[1] ?? '');

expectedApiQueryKeys.forEach((key) => {
  if (!query.has(key)) {
    throw new Error(`Lead pool API query is missing ${key}.`);
  }
});
leadPoolForbiddenApiQueryKeys.forEach((key) => {
  if (query.has(key)) {
    throw new Error(`Lead pool API query sends legacy key ${key}.`);
  }
});
if (query.get('status') !== 'pending_follow' || query.get('submittedFrom') !== '2026-07-01') {
  throw new Error('Lead pool API query mapping drifted.');
}

const actionPaths = {
  followup: '/admin/application-leads/lead%2Faction-1/follow-records',
  complete: '/admin/application-leads/lead%2Faction-1/complete',
  assign: '/admin/application-leads/lead%2Faction-1/assign',
  overrideStatus: '/admin/application-leads/lead%2Faction-1/override-status',
} as const;

Object.entries(actionPaths).forEach(([action, expectedPath]) => {
  if (buildLeadPoolActionPath(action as keyof typeof leadPoolActionEndpoints, 'lead/action-1') !== expectedPath) {
    throw new Error(`Lead pool action path drifted: ${action}.`);
  }
});

if (!leadPoolApiClientSource.includes('requestAdminJson') || leadPoolApiClientSource.includes('fetch(')) {
  throw new Error('Lead pool API client must keep the shared request boundary.');
}
if (!leadPoolActionApiSource.includes('requestJson<ApplicationLeadDto>')) {
  throw new Error('Lead pool write actions must keep the API request boundary.');
}

[
  'await refreshDetail(updatedLead.leadId)',
  'await loadRows(submittedQuery)',
  'messageApi.error(getSafeLeadPoolActionErrorMessage(error))',
  'getSafeLeadPoolReadErrorMessage(error)',
  'leadPoolApi.assign',
  'leadPoolApi.followup',
  'leadPoolApi.complete',
  'leadPoolApi.overrideStatus',
].forEach((token) => {
  if (!leadsPageSource.includes(token)) {
    throw new Error(`Lead pool readback/error boundary is missing: ${token}.`);
  }
});

if (
  leadsPageSource.includes('messageApi.error(error.message)') ||
  leadsPageSource.includes('messageApi.error(String(') ||
  leadsPageSource.includes('fetch(')
) {
  throw new Error('Lead pool page must not expose raw errors or fetch directly.');
}

if (LEAD_POOL_RBAC_PERMISSION_DENIED_ERROR_CODE !== 'AUTH_PERMISSION_DENIED') {
  throw new Error('Lead pool RBAC denial code drifted.');
}
if (
  getSafeLeadPoolActionErrorMessage(new LeadPoolApiError('AUTH_PERMISSION_DENIED raw permission', 403)) !==
  LEAD_POOL_RBAC_FORBIDDEN_ACTION_COPY
) {
  throw new Error('Lead pool 403 must hide permission internals.');
}
if (getSafeLeadPoolActionErrorMessage(new LeadPoolApiError('raw backend detail', 500)) !== '操作失败，请稍后重试') {
  throw new Error('Lead pool write errors must remain safe.');
}
if (getSafeLeadPoolReadErrorMessage(new LeadPoolApiError('raw backend detail', 500)) !== '线索加载失败，请稍后重试') {
  throw new Error('Lead pool read errors must remain safe.');
}

console.log('lead pool API boundaries passed');
