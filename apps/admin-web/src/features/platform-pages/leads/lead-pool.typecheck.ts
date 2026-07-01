import {
  LEAD_POOL_API_BASE_PATH,
  LEAD_POOL_DEFAULT_API_SOURCE,
  LEAD_POOL_SEARCH_TRIGGER,
  LEAD_POOL_TABLE_SCROLL_X,
  buildApplicationLeadListPath,
  deliveryStatusLabelMap,
  followupActionUnavailableMessage,
  isResumeMatchingSlaOverdue,
  leadPoolActionEndpoints,
  leadPoolActionMatrix,
  leadPoolApi,
  leadPoolApiEndpoints,
  leadPoolApiQueryKeys,
  leadPoolForbiddenApiQueryKeys,
  leadPoolWorkflowStatuses,
  leadSourceLabelMap,
  leadStatusLabelMap,
  leadStatusDotClassMap,
  mapApplicationLeadForDisplay,
} from './lead-pool-api';
import { ApplicationStatus, InterviewStatus } from '@nuanyi/shared-kernel';
import { readFileSync } from 'node:fs';

const leadsPageSource = readFileSync(new URL('./leads-page.tsx', import.meta.url), 'utf8');

if (leadsPageSource.includes('fetch(') || leadsPageSource.includes('/api/v1')) {
  throw new Error('Lead pool page must not fetch directly; all network access stays in lead-pool-api adapter.');
}

if (leadsPageSource.includes('continue_processing')) {
  throw new Error('Lead pool page must not treat continue_processing as a new write/status action.');
}

if (leadsPageSource.includes('联系成功') || leadsPageSource.includes('联系失败')) {
  throw new Error('Lead pool MVP must not show contact success/failure as a primary workflow.');
}

if (LEAD_POOL_DEFAULT_API_SOURCE !== 'mock') {
  throw new Error('Lead pool must default to mock until API is integrated into the shared test env.');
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

if (followupActionUnavailableMessage !== '暂未接入') {
  throw new Error('Lead pool followup actions must fail with a short Chinese unavailable message before API write endpoints exist.');
}

const expectedActionEndpoints = {
  followup: 'POST /api/v1/admin/application-leads/:leadId/follow-records',
  complete: 'POST /api/v1/admin/application-leads/:leadId/complete',
  assign: 'POST /api/v1/admin/application-leads/:leadId/assign',
} as const satisfies typeof leadPoolActionEndpoints;

Object.entries(expectedActionEndpoints).forEach(([action, endpoint]) => {
  if (leadPoolActionEndpoints[action as keyof typeof leadPoolActionEndpoints] !== endpoint) {
    throw new Error(`Lead pool action endpoint contract drifted: ${action}`);
  }
});

const requiredLeadStatuses = [
  'pending_assignment',
  'pending_follow',
  'following',
  'completed',
] as const;

if (leadPoolWorkflowStatuses.join(',') !== requiredLeadStatuses.join(',')) {
  throw new Error('Lead pool main workflow must stay limited to pending_assignment/pending_follow/following/completed.');
}

requiredLeadStatuses.forEach((status) => {
  if (!leadStatusLabelMap[status] || !leadStatusDotClassMap[status]) {
    throw new Error(`Lead pool status label is missing: ${status}`);
  }
});

const expectedActionMatrix = {
  pending_assignment: ['assign', 'view'],
  pending_follow: ['reassign', 'followup', 'view'],
  following: ['followup', 'complete', 'view'],
  completed: ['view'],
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

const requiredSources = ['miniapp_delivery', 'platform_record', 'operation_recommend'] as const;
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
  candidateName: '真实求职者',
  mobile: '13812345678',
  idCardNumber: '310101199001010000',
  disabilityCertificateNumber: 'DISABILITY-PRIVATE',
  privateAttachmentUrl: 'https://private.example.com/resume.pdf',
  jobTitle: '行政文员',
  companyName: '真实企业',
  city: '上海市',
  leadStatus: 'pending_follow',
  applicationStatus: 'submitted',
  interviewStatus: 'pending_confirmation',
  statusDurationHours: 49,
  source: 'miniapp_delivery',
  appliedAt: '2026-07-01T01:18:00.000Z',
  latestUpdatedAt: '2026-07-01T02:18:00.000Z',
  currentStaff: '待分配',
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
});

if (mappedApiLead.maskedMobile !== '138****5678') {
  throw new Error('Lead pool API mapper must mask raw mobile before it reaches the view model.');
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

await leadPoolApi.followup({ leadId: rows[0].leadId, note: '测试跟进' })
  .then(() => {
    throw new Error('Lead pool followup action must not mock a successful business state mutation.');
  })
  .catch((error: unknown) => {
    if (!(error instanceof Error) || error.message !== followupActionUnavailableMessage) {
      throw new Error('Lead pool followup action must reject with the unavailable boundary message.');
    }
  });

await leadPoolApi.complete({ leadId: rows[0].leadId, reason: 'other', note: '测试完单' })
  .then(() => {
    throw new Error('Lead pool complete action must not mock a successful business state mutation.');
  })
  .catch((error: unknown) => {
    if (!(error instanceof Error) || error.message !== followupActionUnavailableMessage) {
      throw new Error('Lead pool complete action must reject with the unavailable boundary message.');
    }
  });
