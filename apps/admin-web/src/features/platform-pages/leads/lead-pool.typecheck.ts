import {
  LEAD_POOL_API_BASE_PATH,
  LEAD_POOL_DEFAULT_API_SOURCE,
  LEAD_POOL_RBAC_FORBIDDEN_ACTION_COPY,
  LEAD_POOL_RBAC_PERMISSION_DENIED_ERROR_CODE,
  LEAD_POOL_SEARCH_TRIGGER,
  LEAD_POOL_TABLE_SCROLL_X,
  LEAD_POOL_ACTION_REAL_API_POLICY,
  buildApplicationLeadListPath,
  buildLeadPoolActionPath,
  deliveryStatusLabelMap,
  isResumeMatchingSlaOverdue,
  leadPoolActionEndpoints,
  leadPoolActionMatrix,
  leadPoolApi,
  leadPoolApiEndpoints,
  leadPoolApiQueryKeys,
  leadPoolForbiddenApiQueryKeys,
  leadPoolWorkflowStatuses,
  leadSourceLabelMap,
  leadStatusBadgeMetaMap,
  leadStatusLabelMap,
  mapApplicationLeadForDisplay,
  getSafeLeadPoolActionErrorMessage,
  getSafeLeadPoolReadErrorMessage,
  LeadPoolApiError,
} from './lead-pool-api';
import { ApplicationStatus, InterviewStatus } from '@nuanyi/shared-kernel';
import { readFileSync } from 'node:fs';

const leadsPageSource = readFileSync(new URL('./leads-page.tsx', import.meta.url), 'utf8');
const adminGlobalStyleSource = readFileSync(new URL('../../../../app/globals.css', import.meta.url), 'utf8');
const leadPoolActionDialogsSource = readFileSync(new URL('./lead-pool-action-dialogs.tsx', import.meta.url), 'utf8');
const leadPoolActionRendererSource = readFileSync(new URL('./lead-pool-action-renderer.tsx', import.meta.url), 'utf8');
const leadPoolDetailDrawerSource = readFileSync(new URL('./lead-pool-detail-drawer.tsx', import.meta.url), 'utf8');
const leadPoolDetailPanelSource = readFileSync(new URL('./lead-pool-detail-panel.tsx', import.meta.url), 'utf8');
const leadPoolPageConfigSource = readFileSync(new URL('./lead-pool-page-config.tsx', import.meta.url), 'utf8');
const leadPoolFacadeSource = readFileSync(new URL('./lead-pool-api.ts', import.meta.url), 'utf8');
const leadPoolContractSource = readFileSync(new URL('./lead-pool-contract.ts', import.meta.url), 'utf8');
const leadPoolPolicySource = readFileSync(new URL('./lead-pool-policy.ts', import.meta.url), 'utf8');
const leadPoolMetaSource = readFileSync(new URL('./lead-pool-meta.ts', import.meta.url), 'utf8');
const leadPoolMapperSource = readFileSync(new URL('./lead-pool-mapper.ts', import.meta.url), 'utf8');
const leadPoolApiClientSource = readFileSync(new URL('./lead-pool-api-client.ts', import.meta.url), 'utf8');
const adminApiClientSource = readFileSync(new URL('../shared/admin-api-client.ts', import.meta.url), 'utf8');
const leadPoolActionApiSource = readFileSync(new URL('./lead-pool-action-api.ts', import.meta.url), 'utf8');
const leadPoolMockSource = readFileSync(new URL('./lead-pool-mock.ts', import.meta.url), 'utf8');
const leadPoolRuntimeSources = {
  'leads-page.tsx': leadsPageSource,
  'lead-pool-contract.ts': leadPoolContractSource,
  'lead-pool-policy.ts': leadPoolPolicySource,
  'lead-pool-meta.ts': leadPoolMetaSource,
  'lead-pool-mapper.ts': leadPoolMapperSource,
  'lead-pool-action-api.ts': leadPoolActionApiSource,
  'lead-pool-action-renderer.tsx': leadPoolActionRendererSource,
  'lead-pool-page-config.tsx': leadPoolPageConfigSource,
  'lead-pool-detail-panel.tsx': leadPoolDetailPanelSource,
  'lead-pool-mock.ts': leadPoolMockSource,
};

[
  {
    fileName: 'lead-pool-contract.ts',
    source: leadPoolContractSource,
    requiredTokens: ['LeadPoolApiAdapter', 'LeadPoolDetail', 'ApplicationLeadDto'],
  },
  {
    fileName: 'lead-pool-policy.ts',
    source: leadPoolPolicySource,
    requiredTokens: ['LEAD_POOL_ACTION_REAL_API_POLICY', 'getSafeLeadPoolActionErrorMessage', 'leadPoolActionEndpoints'],
  },
  {
    fileName: 'lead-pool-meta.ts',
    source: leadPoolMetaSource,
    requiredTokens: ['leadPoolWorkflowStatuses', 'leadPoolActionMatrix', 'leadStatusBadgeMetaMap'],
  },
  {
    fileName: 'lead-pool-mapper.ts',
    source: leadPoolMapperSource,
    requiredTokens: ['mapApplicationLeadForDisplay', 'toRow', 'maskMobile', 'isResumeMatchingSlaOverdue', 'toLeadStatus'],
  },
  {
    fileName: 'lead-pool-api-client.ts',
    source: leadPoolApiClientSource,
    requiredTokens: ['requestJson', 'requestAdminJson', 'LEAD_POOL_API_BASE_PATH', 'buildApplicationLeadListPath'],
  },
  {
    fileName: 'admin-api-client.ts',
    source: adminApiClientSource,
    requiredTokens: [
      'requestAdminJson',
      'buildAdminApiUrl',
      'getAdminSessionAccountId',
      'isAdminApiResponseEnvelope',
      'readAdminApiErrorMessage',
    ],
  },
  {
    fileName: 'lead-pool-action-api.ts',
    source: leadPoolActionApiSource,
    requiredTokens: [
      'applicationLeadActionsApi',
      'buildLeadPoolActionPath',
      'AssignApplicationLeadRequestBody',
      'FollowApplicationLeadRequestBody',
      'CompleteApplicationLeadRequestBody',
      'assertApplicationLeadDetail',
    ],
  },
  {
    fileName: 'lead-pool-mock.ts',
    source: leadPoolMockSource,
    requiredTokens: ['mockLeadDetails', 'mockLeadPoolApi', 'includesKeyword', 'inDateRange', 'rejectUnavailableAction'],
  },
  {
    fileName: 'lead-pool-action-dialogs.tsx',
    source: leadPoolActionDialogsSource,
    requiredTokens: ['LeadPoolActionDialogs', 'LeadPoolAssignFormValues', 'LeadPoolFollowupFormValues', 'LeadPoolCompleteFormValues'],
  },
  {
    fileName: 'lead-pool-action-renderer.tsx',
    source: leadPoolActionRendererSource,
    requiredTokens: [
      'LeadPoolActionRenderer',
      'leadPoolActionMatrix',
      'onView',
      'onAssign',
      'onFollowup',
      'onComplete',
      '查看详情',
      '分配',
      '再次分配',
      '跟进',
      '继续跟进',
      '标记完单',
      'canUseLeadActionPermission(action, permissionSession)',
    ],
  },
  {
    fileName: 'lead-pool-detail-drawer.tsx',
    source: leadPoolDetailDrawerSource,
    requiredTokens: [
      'LeadPoolDetailDrawer',
      'LeadPoolDetailPanel',
      '正在加载线索详情',
      '请选择线索查看详情',
      'admin-detail-footer',
      'admin-lead-detail-drawer',
    ],
  },
  {
    fileName: 'lead-pool-detail-panel.tsx',
    source: leadPoolDetailPanelSource,
    requiredTokens: ['LeadPoolDetailPanel', 'renderTimeline', '求职者与简历摘要', '投递与职位信息'],
  },
  {
    fileName: 'lead-pool-page-config.tsx',
    source: leadPoolPageConfigSource,
    requiredTokens: [
      'leadStatusOptions',
      'leadStatusTabItems',
      'cityOptions',
      'initialLeadPoolQuery',
      'LeadPoolFilterValues',
      'toListQuery',
      'buildLeadPoolColumns',
    ],
  },
].forEach(({ fileName, source, requiredTokens }) => {
  requiredTokens.forEach((token) => {
    if (!source.includes(token)) {
      throw new Error(`Lead pool adapter split guard: ${fileName} is missing ${token}.`);
    }
  });
});

[
  'const mockLeadDetails',
  'mockLeadPoolApi',
  'requestJson',
  'buildLeadPoolActionPath',
  'applicationLeadActionsApi',
].forEach((implementationToken) => {
  if (
    leadPoolContractSource.includes(implementationToken) ||
    leadPoolPolicySource.includes(implementationToken) ||
    leadPoolMetaSource.includes(implementationToken)
  ) {
    throw new Error(`Lead pool contract/policy/meta split must not absorb mapper/client/mock code: ${implementationToken}`);
  }
});

[
  'const mockLeadDetails',
  'mockLeadPoolApi',
  'requestJson',
  'buildLeadPoolActionPath',
  'applicationLeadActionsApi',
  'leadPoolActionEndpoints',
].forEach((forbiddenToken) => {
  if (leadPoolMapperSource.includes(forbiddenToken)) {
    throw new Error(`Lead pool mapper split must not absorb client/action/mock code: ${forbiddenToken}`);
  }
});

[
  'const mockLeadDetails',
  'mockLeadPoolApi',
  'mapApplicationLeadForDisplay',
  'toRow',
  'buildLeadPoolActionPath',
  'applicationLeadActionsApi',
  'leadPoolActionEndpoints',
].forEach((forbiddenToken) => {
  if (leadPoolApiClientSource.includes(forbiddenToken)) {
    throw new Error(`Lead pool API client split must not absorb mock/mapper/action code: ${forbiddenToken}`);
  }
});

[
  'requestJson',
  'buildLeadPoolActionPath',
  'applicationLeadActionsApi',
  'leadPoolActionEndpoints',
  'mapApplicationLeadForDisplay',
].forEach((forbiddenToken) => {
  if (leadPoolMockSource.includes(forbiddenToken)) {
    throw new Error(`Lead pool mock split must not absorb client/mapper/action code: ${forbiddenToken}`);
  }
});

[
  "from './lead-pool-contract'",
  "from './lead-pool-policy'",
  "from './lead-pool-meta'",
  "from './lead-pool-mapper'",
  "from './lead-pool-api-client'",
  "from './lead-pool-action-api'",
  "from './lead-pool-mock'",
].forEach((requiredFacadeExport) => {
  if (!leadPoolFacadeSource.includes(requiredFacadeExport)) {
    throw new Error(`Lead pool facade must keep compatibility exports: ${requiredFacadeExport}`);
  }
});

[
  'function padDatePart',
  'function maskMobile',
  'function toLeadStatus',
  'function toApplicationStatus',
  'function toInterviewStatus',
  'function toLeadSource',
  'function getStatusDurationHours',
  'export function mapApplicationLeadForDisplay',
  'export function isResumeMatchingSlaOverdue',
  'export async function requestJson',
  'export function buildApplicationLeadListPath',
  'type AssignApplicationLeadRequestBody',
  'type FollowApplicationLeadRequestBody',
  'type CompleteApplicationLeadRequestBody',
  'function buildPostRequestInit',
  'const applicationLeadActionsApi',
  'function assertApplicationLeadDetail',
  'const mockLeadDetails',
  'function includesKeyword',
  'function inDateRange',
  'function rejectUnavailableAction',
  'const mockLeadPoolApi',
].forEach((movedMapperToken) => {
  if (leadPoolFacadeSource.includes(movedMapperToken)) {
    throw new Error(`Lead pool facade must not keep moved helper after adapter split: ${movedMapperToken}`);
  }
});

[
  'mapApplicationLeadForDisplay',
  'toRow',
  'requestJson',
  'buildApplicationLeadListPath',
  'applicationLeadActionsApi',
  'buildLeadPoolActionPath',
  'mockLeadPoolApi',
].forEach((compatExport) => {
  if (!leadPoolFacadeSource.includes(compatExport)) {
    throw new Error(`Lead pool facade must continue re-exporting existing import: ${compatExport}`);
  }
});

[
  'function getApiBaseUrl',
  'function buildApiUrl',
  'function getAdminSessionAccountId',
  'async function readErrorMessage',
  'function isApiResponseEnvelope',
  'fetch(',
].forEach((forbiddenToken) => {
  if (leadPoolApiClientSource.includes(forbiddenToken)) {
    throw new Error(`Lead pool API client must use shared admin API client instead of copying: ${forbiddenToken}`);
  }
});

if (!adminApiClientSource.includes('fetch(buildAdminApiUrl(path, basePath)')) {
  throw new Error('Shared admin API client must own the fetch boundary.');
}

if (!leadPoolActionApiSource.includes('requestJson<ApplicationLeadDto>')) {
  throw new Error('Lead pool action API module must own action request calls.');
}

[
  'buildApplicationLeadListPath',
  'const mockLeadDetails',
  'mockLeadPoolApi',
].forEach((forbiddenToken) => {
  if (leadPoolActionApiSource.includes(forbiddenToken)) {
    throw new Error(`Lead pool action API split must not absorb list/client/mock code: ${forbiddenToken}`);
  }
});

const expectedMockStatusTokens = [
  "leadStatus: 'pending_assignment'",
  "leadStatus: 'pending_follow'",
  "leadStatus: 'following'",
  "leadStatus: 'completed'",
] as const;

expectedMockStatusTokens.forEach((statusToken) => {
  if (!leadPoolMockSource.includes(statusToken)) {
    throw new Error(`Lead pool mock fixture is missing status preview: ${statusToken}`);
  }
});

if (leadsPageSource.includes('fetch(') || leadsPageSource.includes('/api/v1')) {
  throw new Error('Lead pool page must not fetch directly; all network access stays in lead-pool-api adapter.');
}

[
  'requestJson',
  'buildApiUrl',
  'buildLeadPoolActionPath',
  'AssignApplicationLeadRequestBody',
  'FollowApplicationLeadRequestBody',
  'CompleteApplicationLeadRequestBody',
  'const mockLeadDetails',
  'mockLeadPoolApi',
  'leadStatus: ',
  'leadPoolWorkflowStatuses =',
  'leadPoolActionEndpoints',
].forEach((forbiddenToken) => {
  if (leadsPageSource.includes(forbiddenToken)) {
    throw new Error(`Lead pool page must stay composition-only and not absorb adapter/state-machine code: ${forbiddenToken}`);
  }
});

[
  'LeadPoolActionDialogs',
  'LeadPoolActionRenderer',
  'LeadPoolDetailDrawer',
].forEach((requiredToken) => {
  if (!leadsPageSource.includes(requiredToken)) {
    throw new Error(`Lead pool page must compose split page-local components: ${requiredToken}`);
  }
});

[
  'LeadPoolDetailPanel',
  'leadPoolActionMatrix',
  'admin-table-action-row',
  'rootClassName="admin-lead-detail-drawer"',
  '正在加载线索详情',
  '请选择线索查看详情',
].forEach((forbiddenToken) => {
  if (leadsPageSource.includes(forbiddenToken)) {
    throw new Error(`Lead pool page must not inline action row or detail drawer shell after split: ${forbiddenToken}`);
  }
});

if (!leadPoolActionRendererSource.includes('disabled={isSubmitting}')) {
  throw new Error('Lead pool action renderer buttons must be disabled while an action is submitting.');
}

if (!leadPoolActionRendererSource.includes('AdminTableActionRow') || !leadPoolActionRendererSource.includes('AdminTableActionButton')) {
  throw new Error('Lead pool action renderer must use the shared AdminTableActionRow/AdminTableActionButton.');
}

if (leadPoolActionRendererSource.includes('icon={<') || leadPoolActionRendererSource.includes('@ant-design/icons')) {
  throw new Error('Lead pool table actions must not render icons.');
}

if (!leadPoolActionRendererSource.includes('key="complete" danger')) {
  throw new Error('Lead pool complete action must keep a clear terminal-action visual style.');
}

[
  'leadPoolApi.assign',
  'leadPoolApi.followup',
  'leadPoolApi.complete',
].forEach((requiredToken) => {
  if (!leadsPageSource.includes(requiredToken)) {
    throw new Error(`Lead pool page must keep action orchestration through leadPoolApi facade: ${requiredToken}`);
  }
});

[
  'leadPoolApi',
  'requestJson',
  'buildLeadPoolActionPath',
  'applicationLeadActionsApi',
  'fetch(',
  'const mockLeadDetails',
  'mockLeadPoolApi',
  'AssignApplicationLeadRequestBody',
  'FollowApplicationLeadRequestBody',
  'CompleteApplicationLeadRequestBody',
  'leadPoolWorkflowStatuses =',
].forEach((forbiddenToken) => {
  if (
    leadPoolActionDialogsSource.includes(forbiddenToken) ||
    leadPoolActionRendererSource.includes(forbiddenToken) ||
    leadPoolDetailDrawerSource.includes(forbiddenToken) ||
    leadPoolDetailPanelSource.includes(forbiddenToken) ||
    leadPoolPageConfigSource.includes(forbiddenToken)
  ) {
    throw new Error(`Lead pool split display components must not absorb adapter code: ${forbiddenToken}`);
  }
});

if (leadsPageSource.includes('eslint-disable-next-line react-hooks/exhaustive-deps')) {
  throw new Error('Lead pool page must not suppress react-hooks/exhaustive-deps after query loading cleanup.');
}

[
  'const leadStatusOptions',
  'const cityOptions',
  'function buildLeadPoolColumns',
  'function toListQuery',
].forEach((forbiddenToken) => {
  if (leadsPageSource.includes(forbiddenToken)) {
    throw new Error(`Lead pool page must keep filter/table config in lead-pool-page-config.tsx: ${forbiddenToken}`);
  }
});

[
  'leadStatusOptions',
  'leadStatusTabItems',
  'cityOptions',
  'initialLeadPoolQuery',
  'toListQuery',
  'buildLeadPoolColumns',
].forEach((requiredToken) => {
  if (!leadPoolPageConfigSource.includes(requiredToken)) {
    throw new Error(`Lead pool page config is missing required token: ${requiredToken}`);
  }
});

if (!leadsPageSource.includes('AdminTimeRangeFilter')) {
  throw new Error('Lead pool page must keep shared Chinese time range filter component.');
}

if (leadsPageSource.includes('continue_processing')) {
  throw new Error('Lead pool page must not treat continue_processing as a new write/status action.');
}

if (leadsPageSource.includes('联系成功') || leadsPageSource.includes('联系失败')) {
  throw new Error('Lead pool MVP must not show contact success/failure as a primary workflow.');
}

if (LEAD_POOL_DEFAULT_API_SOURCE !== 'api') {
  throw new Error('Lead pool must default to API after lead action endpoints are integrated.');
}

if (LEAD_POOL_ACTION_REAL_API_POLICY.refreshDetailSourceOfTruth !== 'backend_detail_after_refresh') {
  throw new Error('Lead pool API action policy must keep refreshed backend detail as the source of truth.');
}

if (LEAD_POOL_API_BASE_PATH !== '/api/v1') {
  throw new Error('Lead pool API mode must keep the shared /api/v1 base path.');
}

if (leadPoolApiEndpoints.list !== 'GET /admin/application-leads') {
  throw new Error('Lead pool list API endpoint must stay aligned to /admin/application-leads.');
}

if (leadPoolApiEndpoints.detail !== 'GET /admin/application-leads/:leadId') {
  throw new Error('Lead pool detail API endpoint must stay aligned to /admin/application-leads/:leadId.');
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
  throw new Error('Lead pool API query keys must stay aligned with RESUME-LEAD-API-QUERY-02.');
}

const apiListPath = buildApplicationLeadListPath('/admin/application-leads', {
  keyword: '王明',
  companyName: '暖益科技',
  jobTitle: '行政文员',
  leadStatus: 'pending_follow',
  city: '上海市',
  dateRange: ['2026-07-01', '2026-07-02'],
  page: 2,
  pageSize: 20,
});
const apiQuery = new URLSearchParams(apiListPath.split('?')[1] ?? '');

expectedApiQueryKeys.forEach((key) => {
  if (!apiQuery.has(key)) {
    throw new Error(`Lead pool API query is missing key: ${key}`);
  }
});

leadPoolForbiddenApiQueryKeys.forEach((key) => {
  if (apiQuery.has(key) || apiListPath.includes(`${key}=`)) {
    throw new Error(`Lead pool API query must not send legacy key: ${key}`);
  }
});

if (apiQuery.get('status') !== 'pending_follow') {
  throw new Error('Lead pool API query must map page leadStatus to API status.');
}

if (apiQuery.get('submittedFrom') !== '2026-07-01' || apiQuery.get('submittedTo') !== '2026-07-02') {
  throw new Error('Lead pool API adapter must map dateRange to submittedFrom/submittedTo query parameters.');
}

if (LEAD_POOL_SEARCH_TRIGGER !== 'submit') {
  throw new Error('Lead pool search must only filter after Enter/query submit.');
}

if (LEAD_POOL_TABLE_SCROLL_X < 1200) {
  throw new Error('Lead pool table must keep horizontal scroll width for narrow screens.');
}

const expectedActionEndpoints = {
  followup: 'POST /api/v1/admin/application-leads/:leadId/follow-records',
  complete: 'POST /api/v1/admin/application-leads/:leadId/complete',
  assign: 'POST /api/v1/admin/application-leads/:leadId/assign',
  overrideStatus: 'POST /api/v1/admin/application-leads/:leadId/override-status',
} as const satisfies typeof leadPoolActionEndpoints;

Object.entries(expectedActionEndpoints).forEach(([action, endpoint]) => {
  if (leadPoolActionEndpoints[action as keyof typeof leadPoolActionEndpoints] !== endpoint) {
    throw new Error(`Lead pool action endpoint contract drifted: ${action}`);
  }
});

if (buildLeadPoolActionPath('followup', 'lead/action-1') !== '/admin/application-leads/lead%2Faction-1/follow-records') {
  throw new Error('Lead pool followup action path must point to the current API endpoint.');
}

if (buildLeadPoolActionPath('complete', 'lead/action-1') !== '/admin/application-leads/lead%2Faction-1/complete') {
  throw new Error('Lead pool complete action path must point to the current API endpoint.');
}

if (buildLeadPoolActionPath('assign', 'lead/action-1') !== '/admin/application-leads/lead%2Faction-1/assign') {
  throw new Error('Lead pool assign action path must point to the current API endpoint.');
}

if (buildLeadPoolActionPath('overrideStatus', 'lead/action-1') !== '/admin/application-leads/lead%2Faction-1/override-status') {
  throw new Error('Lead pool override status path must point to the current API endpoint.');
}

const requiredLeadStatuses = [
  'pending_assignment',
  'pending_follow',
  'following',
  'completed',
] as const;
const forbiddenLeadStatusTokens = [
  'continue_processing',
  'no_show',
  '爽约',
  "'new'",
  '"new"',
  '新线索',
] as const;

if (leadPoolWorkflowStatuses.join(',') !== requiredLeadStatuses.join(',')) {
  throw new Error('Lead pool main workflow must stay limited to pending_assignment/pending_follow/following/completed.');
}

if (!leadPoolContractSource.includes("export type LeadPoolStatus = 'pending_assignment' | 'pending_follow' | 'following' | 'completed';")) {
  throw new Error('Lead pool status contract must stay frozen to the four MVP workflow statuses.');
}

Object.entries(leadPoolRuntimeSources).forEach(([fileName, source]) => {
  forbiddenLeadStatusTokens.forEach((token) => {
    if (source.includes(token)) {
      throw new Error(`Lead pool MVP freeze forbids legacy/new status token in ${fileName}: ${token}`);
    }
  });
});

requiredLeadStatuses.forEach((status) => {
  if (!leadStatusLabelMap[status] || !leadStatusBadgeMetaMap[status]) {
    throw new Error(`Lead pool status label is missing: ${status}`);
  }
});

const expectedActionMatrix = {
  pending_assignment: ['assign', 'overrideStatus', 'view'],
  pending_follow: ['reassign', 'followup', 'overrideStatus', 'view'],
  following: ['followup', 'complete', 'overrideStatus', 'view'],
  completed: ['overrideStatus', 'view'],
} as const satisfies typeof leadPoolActionMatrix;

Object.entries(expectedActionMatrix).forEach(([status, actions]) => {
  const actualActions = leadPoolActionMatrix[status as keyof typeof leadPoolActionMatrix];

  if (actualActions.join(',') !== actions.join(',')) {
    throw new Error(`Lead pool action matrix drifted for status: ${status}`);
  }
});

const requiredDeliveryStatuses = [
  ApplicationStatus.Submitted,
  ApplicationStatus.Viewed,
  ApplicationStatus.SuitablePendingInvite,
  ApplicationStatus.NotSuitable,
  ApplicationStatus.Cancelled,
  ApplicationStatus.InterviewInvited,
] as const;

requiredDeliveryStatuses.forEach((status) => {
  if (!deliveryStatusLabelMap[status]) {
    throw new Error(`Delivery status label is missing: ${status}`);
  }
});

const requiredSources = ['candidate_apply', 'enterprise_invite', 'miniapp_delivery', 'platform_record', 'operation_recommend'] as const;
requiredSources.forEach((source) => {
  if (!leadSourceLabelMap[source]) {
    throw new Error(`Lead pool source label is missing: ${source}`);
  }
});

const rows = await leadPoolApi.list();

if (rows.length === 0) {
  throw new Error('Lead pool mock adapter must provide preview rows.');
}

if (!rows.every((row) => /^\d{3,4}\*{4}\d{4}$/.test(row.maskedMobile))) {
  throw new Error('Lead pool rows must only expose masked mobile numbers.');
}

const filteredRows = await leadPoolApi.list({ keyword: '王明' });
if (!filteredRows.every((row) => row.candidateName.includes('王明'))) {
  throw new Error('Lead pool mock adapter keyword filter must stay inside adapter boundary.');
}

const firstDetail = await leadPoolApi.detail(rows[0].leadId);
if (!firstDetail.resumeSummary.attachmentResume.includes('权限')) {
  throw new Error('Lead pool detail must describe attachment resume permission boundary.');
}

if (!rows.every((row) => requiredLeadStatuses.includes(row.leadStatus))) {
  throw new Error('Lead pool rows must expose only the four confirmed workflow statuses.');
}

if (!rows.some((row) => row.isResumeSlaOverdue && row.applicationStatus === ApplicationStatus.Viewed)) {
  throw new Error('Lead pool mock rows must include a resume matching SLA overdue preview.');
}

if (!rows.some((row) => row.isResumeSlaOverdue && row.leadStatus === 'following')) {
  throw new Error('Lead pool SLA overdue preview must not create a separate lead status.');
}

const mockDetails = await Promise.all(rows.map((row) => leadPoolApi.detail(row.leadId)));
const serializedMockDetails = JSON.stringify(mockDetails);
[
  '企业继续处理',
  '企业超时未反馈',
  '超过 3 个工作日',
  '标记超时',
  '较匹配待邀约',
].forEach((legacyText) => {
  if (serializedMockDetails.includes(legacyText)) {
    throw new Error(`Lead pool mock copy must not use legacy status/SLA wording: ${legacyText}`);
  }
});

const mappedApiLead = mapApplicationLeadForDisplay({
  leadId: 'api-lead-1',
  applicationId: 'application-api-1',
  candidateName: '真实求职者',
  mobileMasked: '138****5678',
  idCardNumber: '310101199001010000',
  disabilityCertificateNumber: 'DISABILITY-PRIVATE',
  privateAttachmentUrl: 'https://private.example.com/resume.pdf',
  jobTitle: '行政文员',
  company: {
    companyName: '真实企业',
  },
  city: '上海市',
  leadStatus: 'pending_follow',
  applicationStatus: 'submitted',
  interviewStatus: 'pending_confirmation',
  statusDurationDays: 3,
  statusStartedAt: '2026-06-29T02:18:00.000Z',
  source: 'candidate_apply',
  appliedAt: '2026-07-01T01:18:00.000Z',
  latestUpdatedAt: '2026-07-01T02:18:00.000Z',
  assignedTo: '刘青',
  resumeSummary: {
    education: '大专',
    experience: '3 年行政经验',
    expectedCity: '上海市',
    expectedRole: '行政文员',
    accessibilityNeeds: ['无障碍办公'],
    completeness: '92%',
  },
  job: {
    salary: '5000-7000 元/月',
    address: '上海市浦东新区',
    accessibilityTags: ['无障碍办公'],
  },
  followUpRecords: [
    {
      time: '2026-07-02 10:00:00',
      operator: '刘青',
      target: '求职者',
      result: '已跟进',
      remark: '已确认求职意向',
    },
  ],
});

if (mappedApiLead.maskedMobile !== '138****5678') {
  throw new Error('Lead pool API mapper must mask raw mobile before it reaches the view model.');
}

if (mappedApiLead.companyName !== '真实企业' || mappedApiLead.currentStaff !== '刘青') {
  throw new Error('Lead pool API mapper must consume current shared-kernel companyName/assignedTo fields.');
}

if (mappedApiLead.source !== 'candidate_apply') {
  throw new Error('Lead pool API mapper must preserve current API lead source values.');
}

if (mappedApiLead.statusDurationHours !== 72 || mappedApiLead.statusEnteredAt !== '2026-06-29 02:18:00') {
  throw new Error('Lead pool API mapper must map statusStartedAt/statusDurationDays to SLA display fields.');
}

if (mappedApiLead.followRecords.length !== 1) {
  throw new Error('Lead pool API mapper must consume followUpRecords returned by the current API.');
}

const serializedMappedLead = JSON.stringify(mappedApiLead);
if (
  serializedMappedLead.includes('310101199001010000') ||
  serializedMappedLead.includes('DISABILITY-PRIVATE') ||
  serializedMappedLead.includes('private.example.com')
) {
  throw new Error('Lead pool API mapper must not expose private IDs or attachment URLs in the view model.');
}

if (mappedApiLead.applicationStatus !== ApplicationStatus.Submitted) {
  throw new Error('Lead pool detail must keep resume matching state separate as applicationStatus.');
}

if (mappedApiLead.leadStatus !== 'pending_follow') {
  throw new Error('Lead pool API mapper must preserve pending_follow as the shared-kernel/API workflow status.');
}

if (mappedApiLead.interviewStatus !== InterviewStatus.PendingConfirmation) {
  throw new Error('Lead pool detail must keep interview confirmation/result separate as interviewStatus.');
}

if (!mappedApiLead.isResumeSlaOverdue || !isResumeMatchingSlaOverdue(ApplicationStatus.Submitted, 49)) {
  throw new Error('Lead pool SLA rule must flag submitted/viewed resume matching states when duration exceeds 2 days.');
}

if (isResumeMatchingSlaOverdue(ApplicationStatus.InterviewInvited, 72)) {
  throw new Error('Lead pool SLA display rule must only apply to submitted/viewed resume matching states.');
}

const serializedStatusLayers = JSON.stringify({
  leadStatus: mappedApiLead.leadStatus,
  applicationStatus: mappedApiLead.applicationStatus,
  interviewStatus: mappedApiLead.interviewStatus,
});
if (!serializedStatusLayers.includes('pending_confirmation') || !serializedStatusLayers.includes('submitted')) {
  throw new Error('Lead pool detail view model must expose lead/application/interview status layers separately.');
}

if (serializedStatusLayers.includes('completed_reason')) {
  throw new Error('Lead pool completion reason must stay a field, not a status enum.');
}

if (JSON.stringify(mappedApiLead).includes(ApplicationStatus.ContinueProcessing)) {
  throw new Error('Lead pool mapper must not create continue_processing as a new application status.');
}

const mappedNewLeadStatus = mapApplicationLeadForDisplay({
  leadId: 'api-lead-new',
  applicationId: 'application-api-new',
  leadStatus: 'new',
  applicationStatus: 'submitted',
}).leadStatus;
if (mappedNewLeadStatus !== 'pending_assignment') {
  throw new Error('Lead pool mapper must normalize legacy API new status to pending_assignment, not expose new as a main status.');
}

if (leadsPageSource.includes('runUnavailableAction') || leadsPageSource.includes('暂未接入')) {
  throw new Error('Lead pool page must call API action endpoints instead of the unavailable placeholder.');
}

['分配成功', '跟进已记录', '已完单', '状态已更新'].forEach((copy) => {
  if (!leadsPageSource.includes(copy)) {
    throw new Error(`Lead pool action UX copy is missing: ${copy}`);
  }
});

if (
  !leadPoolActionDialogsSource.includes('confirmLoading={isSubmitting}') ||
  !leadPoolActionDialogsSource.includes('if (!isSubmitting)')
) {
  throw new Error('Lead pool action modals must show loading and prevent closing while submitting.');
}

[
  'shouldKeepActionDetailAfterRefresh',
  "return LEAD_POOL_API_SOURCE !== 'api'",
  'setDetail(updatedLead)',
  'refreshAfterAction(updatedLead)',
  'await loadRows(submittedQuery)',
  'await refreshDetail(updatedLead.leadId, updatedLead)',
].forEach((requiredToken) => {
  if (!leadsPageSource.includes(requiredToken)) {
    throw new Error(`Lead pool action success must refresh list/detail without hiding API inconsistency: ${requiredToken}`);
  }
});

[
  'leadStatus: actionDetail.leadStatus',
  'currentStaff: actionDetail.currentStaff',
  'completionReason: actionDetail.completionReason ?? refreshedDetail.completionReason',
  'actionDetail.followRecords.length > refreshedDetail.followRecords.length',
  'actionDetail.operationLogs.length > refreshedDetail.operationLogs.length',
].forEach((forbiddenToken) => {
  if (leadsPageSource.includes(forbiddenToken)) {
    throw new Error(`Lead pool API mode must not silently override refreshed detail with action response: ${forbiddenToken}`);
  }
});

if (!leadsPageSource.includes('getSafeLeadPoolReadErrorMessage(error)')) {
  throw new Error('Lead pool list/detail read errors must use safe Chinese messages.');
}

if (!leadPoolActionDialogsSource.includes('cancelButtonProps={{ disabled: isSubmitting }}')) {
  throw new Error('Lead pool action modals must disable cancel buttons while submitting.');
}

['请输入分配对象', '请录入跟进内容', '请选择完单原因'].forEach((copy) => {
  if (!leadPoolActionDialogsSource.includes(copy)) {
    throw new Error(`Lead pool action validation copy is missing: ${copy}`);
  }
});

if (!leadPoolActionDialogsSource.includes('完单仅需选择原因，备注无需填写。')) {
  throw new Error('Lead pool completion note must keep user-facing completion guidance.');
}

if (leadsPageSource.includes('note: values.note')) {
  throw new Error('Lead pool completion action must not send note until API accepts it.');
}

if (leadsPageSource.includes('messageApi.error(error') || leadsPageSource.includes('messageApi.error(String(')) {
  throw new Error('Lead pool action error toast must not expose raw error details.');
}

[
  'messageApi.error(getSafeLeadPoolActionErrorMessage(error))',
  'const submitAssign = async',
  'const submitFollowup = async',
  'const submitComplete = async',
  'const submitOverrideStatus = async',
  'leadPoolApi.assign',
  'leadPoolApi.followup',
  'leadPoolApi.complete',
  'leadPoolApi.overrideStatus',
].forEach((requiredToken) => {
  if (!leadsPageSource.includes(requiredToken)) {
    throw new Error(`Lead pool write actions must stay behind the safe action error adapter: ${requiredToken}`);
  }
});

[
  'messageApi.error(error?.message',
  'messageApi.error((error',
  'messageApi.error(raw',
  'permissionCode',
  'PermissionCode',
  'roleName',
  'session.permissions',
  'permissions.includes',
].forEach((forbiddenToken) => {
  if (leadsPageSource.includes(forbiddenToken)) {
    throw new Error(`Lead pool page must not expose RBAC internals or raw backend details: ${forbiddenToken}`);
  }
});

if (getSafeLeadPoolActionErrorMessage(new LeadPoolApiError('server raw url token', 500)) !== '操作失败，请稍后重试') {
  throw new Error('Lead pool action errors must use a safe generic message.');
}

if (getSafeLeadPoolActionErrorMessage(new LeadPoolApiError('unauthorized raw detail', 401)) !== '请重新登录') {
  throw new Error('Lead pool action 401 errors should ask the operator to log in again.');
}

if (LEAD_POOL_RBAC_PERMISSION_DENIED_ERROR_CODE !== 'AUTH_PERMISSION_DENIED') {
  throw new Error('Lead pool RBAC 403 readiness must stay aligned to AUTH_PERMISSION_DENIED.');
}

if (
  getSafeLeadPoolActionErrorMessage(new LeadPoolApiError('AUTH_PERMISSION_DENIED platform:lead:assign session.permissions', 403)) !==
  LEAD_POOL_RBAC_FORBIDDEN_ACTION_COPY
) {
  throw new Error('Lead pool action 403 errors must hide permission code/session details.');
}

if (getSafeLeadPoolReadErrorMessage(new LeadPoolApiError('raw internal stack url token', 500)) !== '线索加载失败，请稍后重试') {
  throw new Error('Lead pool read errors must not expose raw backend details.');
}

if (getSafeLeadPoolReadErrorMessage(new LeadPoolApiError('unauthorized raw detail', 401)) !== '请重新登录') {
  throw new Error('Lead pool read 401 errors should ask the operator to log in again.');
}

[
  'className="admin-lead-filter-item"',
  'className="admin-lead-filter-actions"',
  '<SearchCard',
  'rowClassName="admin-lead-filter-grid"',
  '暂无简历匹配线索',
  "useState<LeadPoolStatus | 'all'>('all')",
  "useMemo<AdminTabCountMap<LeadPoolStatus | 'all'>>",
  'buildCountedAdminTabItems(leadStatusTabItems, tabCounts)',
  'handleStatusTabChange',
].forEach((requiredToken) => {
  if (!leadsPageSource.includes(requiredToken)) {
    throw new Error(`Resume matching lead page UI guard is missing: ${requiredToken}`);
  }
});

[
  "{ label: '全部', value: 'all' }",
  'leadStatusTabItems',
  'pending_assignment',
  'pending_follow',
  'following',
  'completed',
].forEach((requiredToken) => {
  if (!leadPoolPageConfigSource.includes(requiredToken) && !leadPoolMetaSource.includes(requiredToken)) {
    throw new Error(`Resume matching lead tab count guard is missing: ${requiredToken}`);
  }
});

[
  'display: flex',
  'flex-wrap: wrap',
  '.admin-filter-section-card',
  'clamp(220px, 30vw, 420px)',
  'clamp(220px, 34vw, 560px)',
  'max-width: 480px',
  'justify-content: flex-end',
  '.admin-filter-form',
  '.admin-filter-actions',
  '.admin-lead-filter-actions',
].forEach((requiredToken) => {
  if (!adminGlobalStyleSource.includes(requiredToken)) {
    throw new Error(`Resume matching lead filter layout guard is missing: ${requiredToken}`);
  }
});

if (
  adminGlobalStyleSource.includes('grid-template-columns: repeat(3, minmax(180px, 1fr))') ||
  adminGlobalStyleSource.includes('grid-template-columns: repeat(4, minmax(180px, 1fr))')
) {
  throw new Error('Resume matching lead filters must not stretch to oversized equal-width columns.');
}

if (
  leadsPageSource.includes('buildAdminTabItems(leadStatusTabItems)') ||
  leadsPageSource.includes('buildAdminTabItems(withAdminTabCounts(leadStatusTabItems, tabCounts))')
) {
  throw new Error('Resume matching lead status tabs must show counts through buildCountedAdminTabItems.');
}

if (leadsPageSource.indexOf('admin-lead-filter-grid') > leadsPageSource.indexOf('<Tabs')) {
  throw new Error('Resume matching lead filters must render above status tabs.');
}

if (
  leadsPageSource.includes('label="线索状态"') ||
  leadsPageSource.includes('name="leadStatus"') ||
  leadsPageSource.includes("form.setFieldsValue({ leadStatus: 'all'")
) {
  throw new Error('Resume matching lead status must be controlled by table tabs, not filter fields.');
}
