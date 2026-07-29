import { AuditStatus, AuditType } from '@nuanyi/shared-kernel';
import {
  jobAuditApiEndpoints,
  JobAuditApiError,
  mapJobPostingAuditLogForDisplay,
  mapJobPostingAuditDetailForDisplay,
  mapJobPostingAuditTaskForDisplay,
  type JobPostingAuditLogDetailDto,
  type JobPostingAuditTaskDetailDto,
  type JobPostingAuditTaskDto,
  type JobAuditTabKey,
} from './job-audit-api';
import { readFileSync } from 'node:fs';
import {
  JOB_AUDIT_DEFAULT_TAB,
  JOB_AUDIT_SEARCH_TRIGGER,
  jobAuditTabs,
} from './job-audit-page';
import {
  JOB_AUDIT_STATUS_RENDER_MODE,
  JOB_AUDIT_TABLE_SCROLL_X,
} from './job-audit-table';

const pageSource = readFileSync(new URL('./job-audit-page.tsx', import.meta.url), 'utf8');
const adapterSource = readFileSync(new URL('./job-audit-api.ts', import.meta.url), 'utf8');
const clientSource = readFileSync(new URL('./job-audit-client.ts', import.meta.url), 'utf8');
const tableSource = readFileSync(new URL('./job-audit-table.tsx', import.meta.url), 'utf8');
const sharedClientSource = readFileSync(new URL('../shared/admin-api-client.ts', import.meta.url), 'utf8');

if (pageSource.includes('fetch(') || pageSource.includes('/api/v1')) {
  throw new Error('Job audit page must not fetch directly; API access belongs in adapter/client.');
}

[
  'requestAdminJson',
  'jobAuditClient',
  'buildReviewRequestInit',
  'requireAdminBearer: true',
  'new JobAuditApiError(message, status)',
  'requestJson<JobPostingAuditTaskDto>',
].forEach((requiredToken) => {
  if (!clientSource.includes(requiredToken)) {
    throw new Error(`Job audit client split is missing: ${requiredToken}`);
  }
});

[
  'requestAdminJson',
  'buildAdminApiUrl',
  'isAdminApiResponseEnvelope',
].forEach((requiredToken) => {
  if (!sharedClientSource.includes(requiredToken)) {
    throw new Error(`Shared admin API client is missing job audit dependency: ${requiredToken}`);
  }
});

[
  'function getApiBaseUrl',
  'function buildApiUrl',
  'async function readErrorMessage',
  'function isApiResponseEnvelope',
  'fetch(',
].forEach((forbiddenToken) => {
  if (adapterSource.includes(forbiddenToken) || clientSource.includes(forbiddenToken)) {
    throw new Error(`Job audit adapter/client must use shared admin API client instead of copying: ${forbiddenToken}`);
  }
});

[
  'jobAuditClient.list',
  'jobAuditClient.detail',
  'jobAuditClient.review',
  'jobAuditClient.logs',
].forEach((requiredToken) => {
  if (!adapterSource.includes(requiredToken)) {
    throw new Error(`Job audit facade must call split client: ${requiredToken}`);
  }
});

if (!pageSource.includes('JobAuditApiError') || !(new JobAuditApiError('测试错误', 400) instanceof Error)) {
  throw new Error('Job audit page/error handling must keep JobAuditApiError contract.');
}

const expectedJobAuditApiEndpoints = {
  list: 'GET /api/v1/admin/job-posting-audit-tasks',
  detail: 'GET /api/v1/admin/job-posting-audit-tasks/:auditTaskId',
  review: 'POST /api/v1/admin/job-posting-audit-tasks/:auditTaskId/reviews',
  logs: 'GET /api/v1/admin/job-posting-audit-tasks/:auditTaskId/logs',
} as const satisfies typeof jobAuditApiEndpoints;

Object.keys(expectedJobAuditApiEndpoints).forEach((key) => {
  const action = key as keyof typeof expectedJobAuditApiEndpoints;

  if (jobAuditApiEndpoints[action] !== expectedJobAuditApiEndpoints[action]) {
    throw new Error(`Job audit endpoint contract drifted: ${action}`);
  }
});

if (AuditType.JobPosting !== 'job_posting') {
  throw new Error('Job audit must use shared-kernel AuditType.JobPosting.');
}

const requiredJobAuditTabs = ['pending', 'all', 'approved', 'rejected'] as const satisfies readonly JobAuditTabKey[];
const actualJobAuditTabKeys = jobAuditTabs.map((tab) => tab.key);
const actualJobAuditTabLabels = jobAuditTabs.map((tab) => tab.label);

if (!requiredJobAuditTabs.includes('all')) {
  throw new Error('Job audit tabs must include all.');
}

if (JOB_AUDIT_DEFAULT_TAB !== 'pending') {
  throw new Error('Job audit default tab must stay pending.');
}

if (
  actualJobAuditTabKeys.length !== requiredJobAuditTabs.length ||
  !requiredJobAuditTabs.every((tabKey) => actualJobAuditTabKeys.includes(tabKey))
) {
  throw new Error('Job audit tabs must only include pending/all/approved/rejected.');
}

if (actualJobAuditTabKeys.includes('risk_review' as JobAuditTabKey) || actualJobAuditTabLabels.some((label) => label.includes('人工复核'))) {
  throw new Error('Job audit page must not expose risk review tab in MVP.');
}

if (JOB_AUDIT_SEARCH_TRIGGER !== 'submit') {
  throw new Error('Job audit search must only filter after Enter/query submit.');
}

if (JOB_AUDIT_STATUS_RENDER_MODE !== 'dot_text') {
  throw new Error('Job audit table status must render as dot plus text, not colorful tags.');
}

if (JOB_AUDIT_TABLE_SCROLL_X < 1000) {
  throw new Error('Job audit table must keep horizontal scroll width for narrow screens.');
}

const companyColumnIndex = tableSource.indexOf("title: '公司名称'");
const jobTitleColumnIndex = tableSource.indexOf("title: '职位名称'");

if (companyColumnIndex < 0 || jobTitleColumnIndex < 0 || companyColumnIndex > jobTitleColumnIndex) {
  throw new Error('Job audit table must render company full name as the first business column.');
}

if (
  tableSource.includes("title: '公司 / 职位编号'") ||
  tableSource.includes("title: '企业 / 职位编号'") ||
  tableSource.includes("title: '职位编号'") ||
  tableSource.includes('record.jobId')
) {
  throw new Error('Job audit table must not display jobId in the list.');
}

const apiListItemSample = {
  auditTaskId: 'job-audit-api-sample',
  auditType: AuditType.JobPosting,
  jobId: 'job-api-sample',
  title: '无障碍测试工程师',
  companyName: '%E4%B8%8A%E6%B5%B7%E5%90%AF%E6%98%8E%E8%BD%AF%E4%BB%B6%E6%9C%89%E9%99%90%E5%85%AC%E5%8F%B8',
  status: 'pending_audit',
  submittedAt: '2026-06-30T01:00:00.000Z',
  latestUpdatedAt: '2026-06-30T02:00:00.000Z',
  riskResult: '未命中异常风险',
} satisfies JobPostingAuditTaskDto;

const mappedListItem = mapJobPostingAuditTaskForDisplay(apiListItemSample);

if (mappedListItem.jobTitle !== apiListItemSample.title) {
  throw new Error('Job audit API title must map to display jobTitle.');
}

if (mappedListItem.companyName !== '上海启明软件有限公司') {
  throw new Error('Job audit companyName must safely decode URI-encoded API values.');
}

if (mappedListItem.auditStatus !== AuditStatus.PlatformPending) {
  throw new Error('Job audit API pending_audit status must map to platform pending audit.');
}

const offlineListItem = mapJobPostingAuditTaskForDisplay({
  ...apiListItemSample,
  status: 'offline',
});

if (offlineListItem.auditStatus === AuditStatus.PlatformPending) {
  throw new Error('Job audit API offline status must not map to platform pending audit.');
}

const apiDetailSample = {
  ...apiListItemSample,
  status: 'approved',
  description: '负责 Web 和小程序无障碍体验测试，输出问题清单和修复建议。',
  address: '上海市杨浦区国定路 335 号',
  salaryMode: 'negotiable',
  salaryMin: 9000,
  salaryMax: 13000,
  experienceRequirement: '3-5 年',
  educationRequirement: '本科及以上',
  accessibilityTags: ['无障碍办公', '辅助设备'],
  workProvince: '上海市',
  workCity: '上海市',
  workDistrict: '杨浦区',
} satisfies JobPostingAuditTaskDetailDto;

const mappedDetail = mapJobPostingAuditDetailForDisplay(apiDetailSample);

if (
  mappedDetail.auditStatus !== AuditStatus.Approved ||
  mappedDetail.jobContent !== apiDetailSample.description ||
  mappedDetail.workAddress !== apiDetailSample.address ||
  mappedDetail.experienceRequirement !== apiDetailSample.experienceRequirement ||
  mappedDetail.educationRequirement !== apiDetailSample.educationRequirement ||
  mappedDetail.salaryNegotiable !== '是' ||
  mappedDetail.salaryMin !== String(apiDetailSample.salaryMin) ||
  mappedDetail.salaryMax !== String(apiDetailSample.salaryMax) ||
  mappedDetail.workProvince !== apiDetailSample.workProvince ||
  mappedDetail.workCity !== apiDetailSample.workCity ||
  mappedDetail.workDistrict !== apiDetailSample.workDistrict ||
  mappedDetail.accessibilityTags.length !== apiDetailSample.accessibilityTags.length
) {
  throw new Error('Job audit detail API DTO must map enterprise publish fields for display.');
}

const apiLogsSample = {
  profile: {
    title: '无障碍测试工程师',
    companyName: '%E4%B8%8A%E6%B5%B7%E5%90%AF%E6%98%8E%E8%BD%AF%E4%BB%B6%E6%9C%89%E9%99%90%E5%85%AC%E5%8F%B8',
  },
  logs: [
    {
      operation: '企业提交审核',
      time: '2026-06-30T01:00:00.000Z',
      remark: null,
    },
  ],
  pagination: {
    page: 1,
    pageSize: 10,
    totalItems: 23,
    totalPages: 3,
  },
} satisfies JobPostingAuditLogDetailDto;

const mappedLogs = mapJobPostingAuditLogForDisplay(
  apiListItemSample.auditTaskId,
  apiLogsSample,
  { page: 1, pageSize: 10 },
);

if (mappedLogs.pagination.total !== apiLogsSample.pagination.totalItems) {
  throw new Error('Job audit logs pagination must map API totalItems to display total.');
}

if (mappedLogs.profile.jobTitle !== apiLogsSample.profile.title) {
  throw new Error('Job audit logs profile.title must map to display jobTitle.');
}

if (mappedLogs.profile.companyName !== '上海启明软件有限公司') {
  throw new Error('Job audit logs profile companyName must safely decode URI-encoded API values.');
}
