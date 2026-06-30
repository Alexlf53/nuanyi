import { AuditStatus, AuditType } from '@nuanyi/shared-kernel';
import {
  jobAuditApiEndpoints,
  mapJobPostingAuditLogForDisplay,
  mapJobPostingAuditDetailForDisplay,
  mapJobPostingAuditTaskForDisplay,
  type JobPostingAuditLogDetailDto,
  type JobPostingAuditTaskDetailDto,
  type JobPostingAuditTaskDto,
  type JobAuditTabKey,
} from './job-audit-api';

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

const requiredJobAuditTabs = ['pending', 'all', 'risk', 'approved', 'rejected'] as const satisfies readonly JobAuditTabKey[];

if (!requiredJobAuditTabs.includes('all')) {
  throw new Error('Job audit tabs must include all.');
}

const apiListItemSample = {
  auditTaskId: 'job-audit-api-sample',
  auditType: AuditType.JobPosting,
  jobId: 'job-api-sample',
  title: '无障碍测试工程师',
  companyName: '上海启明软件有限公司',
  status: 'pending_audit',
  submittedAt: '2026-06-30T01:00:00.000Z',
  latestUpdatedAt: '2026-06-30T02:00:00.000Z',
  riskResult: '未命中异常风险',
} satisfies JobPostingAuditTaskDto;

const mappedListItem = mapJobPostingAuditTaskForDisplay(apiListItemSample);

if (mappedListItem.jobTitle !== apiListItemSample.title) {
  throw new Error('Job audit API title must map to display jobTitle.');
}

if (mappedListItem.auditStatus !== AuditStatus.PlatformPending) {
  throw new Error('Job audit API pending_audit status must map to platform pending audit.');
}

const apiDetailSample = {
  ...apiListItemSample,
  status: 'approved',
  description: '负责 Web 和小程序无障碍体验测试，输出问题清单和修复建议。',
  address: '上海市杨浦区国定路 335 号',
  salaryMin: 9000,
  salaryMax: 13000,
  headcount: 2,
  experienceRequirement: '3-5 年',
  educationRequirement: '本科及以上',
  jobTags: ['无障碍测试'],
  accessibilityTags: ['无障碍办公', '辅助设备'],
  workProvince: '上海市',
  workCity: '上海市',
  workDistrict: '杨浦区',
  latitude: 31.3015,
  longitude: 121.5082,
} satisfies JobPostingAuditTaskDetailDto;

const mappedDetail = mapJobPostingAuditDetailForDisplay(apiDetailSample);

if (
  mappedDetail.auditStatus !== AuditStatus.Approved ||
  mappedDetail.jobContent !== apiDetailSample.description ||
  mappedDetail.workAddress !== apiDetailSample.address ||
  mappedDetail.experienceRequirement !== apiDetailSample.experienceRequirement ||
  mappedDetail.educationRequirement !== apiDetailSample.educationRequirement ||
  mappedDetail.salaryMin !== String(apiDetailSample.salaryMin) ||
  mappedDetail.salaryMax !== String(apiDetailSample.salaryMax) ||
  mappedDetail.headcount !== String(apiDetailSample.headcount) ||
  mappedDetail.workProvince !== apiDetailSample.workProvince ||
  mappedDetail.workCity !== apiDetailSample.workCity ||
  mappedDetail.workDistrict !== apiDetailSample.workDistrict ||
  mappedDetail.accessibilityTags.length !== apiDetailSample.accessibilityTags.length ||
  mappedDetail.latitude !== String(apiDetailSample.latitude) ||
  mappedDetail.longitude !== String(apiDetailSample.longitude)
) {
  throw new Error('Job audit detail API DTO must map enterprise publish fields for display.');
}

const apiLogsSample = {
  profile: {
    title: '无障碍测试工程师',
    companyName: '上海启明软件有限公司',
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
