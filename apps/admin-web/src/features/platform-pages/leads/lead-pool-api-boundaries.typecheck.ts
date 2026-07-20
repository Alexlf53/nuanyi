import { readFileSync } from 'node:fs';

const leadPoolPolicySource = readFileSync(new URL('./lead-pool-policy.ts', import.meta.url), 'utf8');
const leadPoolApiSource = readFileSync(new URL('./lead-pool-api.ts', import.meta.url), 'utf8');
const leadPoolApiClientSource = readFileSync(new URL('./lead-pool-api-client.ts', import.meta.url), 'utf8');
const leadPoolActionApiSource = readFileSync(new URL('./lead-pool-action-api.ts', import.meta.url), 'utf8');
const leadsPageSource = readFileSync(new URL('./leads-page.tsx', import.meta.url), 'utf8');

[
  "export const LEAD_POOL_DEFAULT_API_SOURCE = 'api' as const;",
  "export const LEAD_POOL_API_SOURCE = LEAD_POOL_DEFAULT_API_SOURCE;",
  "export const LEAD_POOL_API_BASE_PATH = '/api/v1';",
  "list: 'GET /admin/application-leads'",
  "detail: 'GET /admin/application-leads/:leadId'",
  "refreshDetailSourceOfTruth: 'backend_detail_after_refresh'",
].forEach((token) => {
  if (!leadPoolPolicySource.includes(token)) {
    throw new Error(`Lead pool policy truth token drifted: ${token}`);
  }
});

[
  'NEXT_PUBLIC_LEAD_POOL_API_SOURCE',
  "=== 'mock' ? 'mock' : 'api'",
].forEach((forbiddenToken) => {
  if (leadPoolPolicySource.includes(forbiddenToken)) {
    throw new Error(`Lead pool policy must not keep runtime mock switch: ${forbiddenToken}`);
  }
});

[
  'export const leadPoolApi: LeadPoolApiAdapter = applicationLeadApi;',
  'export { mockLeadPoolApi } from \'./lead-pool-mock\';',
].forEach((token) => {
  if (!leadPoolApiSource.includes(token)) {
    throw new Error(`Lead pool adapter boundary drifted: ${token}`);
  }
});

[
  "LEAD_POOL_API_SOURCE === 'api' ? applicationLeadApi : mockLeadPoolApi",
  'process.env.NEXT_PUBLIC_LEAD_POOL_API_SOURCE',
].forEach((forbiddenToken) => {
  if (leadPoolApiSource.includes(forbiddenToken)) {
    throw new Error(`Lead pool runtime must not branch to mock: ${forbiddenToken}`);
  }
});

[
  'requestAdminJson',
  'export function buildApplicationLeadListPath',
  "params.set('candidateNameOrMobile', keyword);",
  "params.set('status', query.leadStatus);",
  "params.set('slaStatus', query.slaStatus);",
  "'keyword'",
  "'page'",
  "'pageSize'",
].forEach((token) => {
  if (!leadPoolApiClientSource.includes(token)) {
    throw new Error(`Lead pool API client token drifted: ${token}`);
  }
});

[
  'pagination: {',
  'page: number;',
  'pageSize: number;',
  'statusCounts: {',
  'total: number;',
  'pending_assignment: number;',
].forEach((token) => {
  if (!leadPoolApiClientSource.includes(token)) {
    throw new Error(`Lead pool pagination contract drifted: ${token}`);
  }
});

if (leadPoolApiClientSource.includes('fetch(')) {
  throw new Error('Lead pool API client must keep the shared request boundary.');
}

if (!leadPoolActionApiSource.includes('requestJson<ApplicationLeadDto>')) {
  throw new Error('Lead pool write actions must keep the API request boundary.');
}

[
  'const totalItems = data.pagination.totalItems ?? data.pagination.total ?? data.items.length;',
  'rows: data.items.map((item) => toRow(mapApplicationLeadForDisplay(item)))',
  'page: data.pagination.page,',
  'pageSize: data.pagination.pageSize,',
  'hasMore: data.pagination.page < totalPages,',
  'statusCounts: {',
  'all: data.statusCounts.total,',
].forEach((token) => {
  if (!leadPoolApiSource.includes(token)) {
    throw new Error(`Lead pool adapter must preserve pagination truth: ${token}`);
  }
});

[
  'leadPoolApi.assign',
  'leadPoolApi.followup',
  'leadPoolApi.complete',
  'leadPoolApi.overrideStatus',
  'messageApi.error(getSafeLeadPoolActionErrorMessage(error))',
  'getSafeLeadPoolReadErrorMessage(error)',
  'const [pagination, setPagination] = useState(',
  'setPagination(result.pagination);',
  'setTabCounts(result.statusCounts);',
  'current: pagination.page,',
  'total: pagination.total,',
  'onChange: handleTablePageChange,',
].forEach((token) => {
  if (!leadsPageSource.includes(token)) {
    throw new Error(`Lead pool page source-truth token drifted: ${token}`);
  }
});

[
  'messageApi.error(error.message)',
  'messageApi.error(String(',
  'fetch(',
  'pagination={{ pageSize: 10, showSizeChanger: false }}',
  'Tab 角标为当前页统计',
  'rows.forEach((row) =>',
  'all: rows.length',
  'applyLeadPoolClientFilters',
].forEach((forbiddenToken) => {
  if (leadsPageSource.includes(forbiddenToken)) {
    throw new Error(`Lead pool page must not expose raw runtime fallback: ${forbiddenToken}`);
  }
});

console.log('lead pool API boundaries passed');
