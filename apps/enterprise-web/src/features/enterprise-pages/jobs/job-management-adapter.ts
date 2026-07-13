import type { EnterpriseSession } from '@nuanyi/shared-kernel';

import type {
  EnterpriseJobDraftInput,
  EnterpriseJobListQuery,
  EnterpriseJobListResult,
  EnterpriseJobRecord,
  EnterpriseJobSessionContext,
} from './job-contract';
import { enterpriseJobDefaultSalaryMonths } from './job-contract';
import {
  deleteEnterpriseJobFromApi,
  publishEnterpriseJobFromApi,
  saveEnterpriseJobDraftFromApi,
  submitEnterpriseJobForReviewFromApi,
  unpublishEnterpriseJobFromApi,
} from './job-actions';
import {
  ensureEnterpriseJobSessionContext,
  getEnterpriseJobFromApi,
  getJobApiSource,
  listEnterpriseJobsFromApi,
} from './job-api-client';
import {
  canDeleteEnterpriseJobRecord,
  normalizeEnterpriseJobActions,
  normalizeEnterpriseJobSalaryRange,
  resolveEnterpriseJobSalaryMode,
} from './job-mapper';

export type {
  EnterpriseJobAction,
  EnterpriseJobAuditStatus,
  EnterpriseJobDraftInput,
  EnterpriseJobListQuery,
  EnterpriseJobListResult,
  EnterpriseJobPublishStatus,
  EnterpriseJobRecord,
  EnterpriseJobSalaryMode,
  EnterpriseJobSalaryRange,
  EnterpriseJobSessionContext,
} from './job-contract';

export {
  enterpriseJobDefaultSalaryMonths,
  enterpriseJobSalaryMaxValue,
  enterpriseJobSalaryMonthsOptions,
} from './job-contract';

export {
  canDeleteEnterpriseJobRecord,
  formatEnterpriseJobSalaryText,
  mapEnterpriseJobDraftInputForTypecheck,
} from './job-mapper';

const mockJobs: EnterpriseJobRecord[] = [
  {
    jobId: 'job-1',
    title: '客服专员',
    province: '浙江省',
    city: '杭州',
    district: '西湖区',
    salaryText: '5-7K',
    salaryMode: 'range',
    salaryRange: { min: 5000, max: 7000, months: enterpriseJobDefaultSalaryMonths },
    salaryNegotiable: false,
    salaryMin: 5000,
    salaryMax: 7000,
    workAddress: '杭州市西湖区文三路 90 号',
    description: '负责线上客户咨询、订单跟进和售后记录整理，可提供读屏软件友好的工作设备。',
    experienceRequirement: '1-3年',
    educationRequirement: '大专',
    accessibilityTags: ['无障碍办公'],
    applications: 24,
    auditStatus: 'approved',
    publishStatus: 'published',
    updatedAt: '2026-06-30 09:18:00',
    availableActions: ['view', 'edit', 'unpublish'],
  },
  {
    jobId: 'job-2',
    title: '仓储文员',
    province: '江苏省',
    city: '苏州',
    district: '工业园区',
    salaryText: '4-6K',
    salaryMode: 'range',
    salaryRange: { min: 4000, max: 6000, months: enterpriseJobDefaultSalaryMonths },
    salaryNegotiable: false,
    salaryMin: 4000,
    salaryMax: 6000,
    workAddress: '苏州市工业园区星湖街 328 号',
    description: '负责入库单据核对、库存台账维护和基础数据录入，岗位支持弹性通勤。',
    experienceRequirement: '不限',
    educationRequirement: '高中/中专',
    accessibilityTags: ['弹性通勤'],
    applications: 11,
    auditStatus: 'rejected',
    publishStatus: 'not_published',
    updatedAt: '2026-06-30 08:42:00',
    availableActions: ['view', 'edit', 'submit_for_review'],
    rejectReason: '请补充详细工作地址和无障碍办公支持说明。',
  },
  {
    jobId: 'job-3',
    title: '数据录入',
    province: '上海市',
    city: '上海',
    district: '徐汇区',
    salaryText: '6-8K',
    salaryMode: 'range',
    salaryRange: { min: 6000, max: 8000, months: enterpriseJobDefaultSalaryMonths },
    salaryNegotiable: false,
    salaryMin: 6000,
    salaryMax: 8000,
    workAddress: '上海市徐汇区漕溪北路 88 号',
    description: '负责业务资料录入、表格校对和异常数据标记。',
    experienceRequirement: '1年以内',
    educationRequirement: '大专',
    accessibilityTags: ['可远程'],
    applications: 18,
    auditStatus: 'platform_pending',
    publishStatus: 'not_published',
    updatedAt: '2026-06-29 18:20:00',
    availableActions: ['view'],
  },
  {
    jobId: 'job-4',
    title: '行政助理',
    province: '江苏省',
    city: '南京',
    district: '建邺区',
    salaryText: '5-8K',
    salaryMode: 'range',
    salaryRange: { min: 5000, max: 8000, months: enterpriseJobDefaultSalaryMonths },
    salaryNegotiable: false,
    salaryMin: 5000,
    salaryMax: 8000,
    workAddress: '南京市建邺区江东中路 258 号',
    description: '协助会议安排、访客登记和办公用品管理。',
    experienceRequirement: '应届生',
    educationRequirement: '本科',
    accessibilityTags: [],
    applications: 7,
    auditStatus: 'draft',
    publishStatus: 'not_published',
    updatedAt: '2026-06-29 15:08:00',
    availableActions: ['view', 'edit', 'submit_for_review'],
  },
  {
    jobId: 'job-5',
    title: '门店接待',
    province: '浙江省',
    city: '宁波',
    district: '鄞州区',
    salaryText: '4-5K',
    salaryMode: 'range',
    salaryRange: { min: 4000, max: 5000, months: enterpriseJobDefaultSalaryMonths },
    salaryNegotiable: false,
    salaryMin: 4000,
    salaryMax: 5000,
    workAddress: '宁波市鄞州区中山东路 188 号',
    description: '负责门店接待、预约登记和客户资料归档。',
    experienceRequirement: '不限',
    educationRequirement: '不限',
    accessibilityTags: ['接受听障'],
    applications: 15,
    auditStatus: 'approved',
    publishStatus: 'offline',
    updatedAt: '2026-06-28 16:36:00',
    availableActions: ['view', 'edit', 'publish'],
  },
];

export function createEnterpriseJobSessionContext(session: EnterpriseSession): EnterpriseJobSessionContext {
  return {
    companyId: session.company.id,
    companyName: session.company.name,
    companyAuthStatus: session.company.authStatus,
    accountId: session.account.id,
  };
}

export async function listEnterpriseJobs(
  query: EnterpriseJobListQuery,
  sessionContext: EnterpriseJobSessionContext,
): Promise<EnterpriseJobListResult> {
  ensureEnterpriseJobSessionContext(sessionContext);
  if (getJobApiSource() === 'api') {
    try {
      return await listEnterpriseJobsFromApi(query, sessionContext);
    } catch (error) {
      if (!shouldFallbackToMockJobs(error)) {
        throw error;
      }
    }
  }

  return listMockEnterpriseJobs(query);
}

export async function getEnterpriseJob(
  jobId: string,
  sessionContext: EnterpriseJobSessionContext,
): Promise<EnterpriseJobRecord> {
  ensureEnterpriseJobSessionContext(sessionContext);
  if (getJobApiSource() === 'api') {
    try {
      return await getEnterpriseJobFromApi(jobId, sessionContext);
    } catch (error) {
      if (!shouldFallbackToMockJobs(error)) {
        throw error;
      }
    }
  }

  return getMockEnterpriseJob(jobId);
}

export function shouldFallbackToMockJobs(error: unknown): boolean {
  if (!isLocalDevelopmentJobFallbackEnabled()) {
    return false;
  }

  const message = getNormalizedFallbackErrorMessage(error);
  return (
    message.includes('failed to fetch')
    || message.includes('fetch failed')
    || message.includes('econnrefused')
    || message.includes('enotfound')
    || message.includes('networkerror')
    || message.includes('socket')
    || message.includes('invalid url')
    || message.includes('failed to parse url')
  );
}

function getNormalizedFallbackErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message.toLowerCase();
  }
  if (typeof error === 'string') {
    return error.toLowerCase();
  }
  return '';
}

export async function saveEnterpriseJobDraft(
  input: EnterpriseJobDraftInput,
  sessionContext: EnterpriseJobSessionContext,
): Promise<EnterpriseJobRecord> {
  ensureEnterpriseJobSessionContext(sessionContext);
  if (getJobApiSource() === 'api') {
    return saveEnterpriseJobDraftFromApi(input, sessionContext);
  }

  await waitForMockLatency();
  const now = formatCurrentJobTime();

  if (input.jobId) {
    const jobIndex = mockJobs.findIndex((item) => item.jobId === input.jobId);
    if (jobIndex < 0) {
      throw new Error('职位不存在或已被删除');
    }

    const current = mockJobs[jobIndex];
    const salaryMode = resolveEnterpriseJobSalaryMode(input);
    const salaryRange = normalizeEnterpriseJobSalaryRange(input);
    const nextJob = normalizeEnterpriseJobActions({
      ...current,
      ...input,
      salaryMode,
      salaryRange,
      salaryNegotiable: salaryMode === 'negotiable',
      salaryMin: salaryRange?.min,
      salaryMax: salaryRange?.max,
      auditStatus: current.auditStatus === 'approved' ? current.auditStatus : 'draft',
      updatedAt: now,
    });
    mockJobs[jobIndex] = nextJob;
    return { ...nextJob };
  }

  const salaryMode = resolveEnterpriseJobSalaryMode(input);
  const salaryRange = normalizeEnterpriseJobSalaryRange(input);
  const nextJob = normalizeEnterpriseJobActions({
    jobId: `job-${Date.now()}`,
    title: input.title?.trim() || '未命名职位',
    city: input.city?.trim() || '待填写',
    salaryText: input.salaryText?.trim() || '面议',
    salaryMode,
    salaryRange,
    salaryNegotiable: salaryMode === 'negotiable',
    salaryMin: salaryRange?.min,
    salaryMax: salaryRange?.max,
    workAddress: input.workAddress?.trim() || '待填写工作地址',
    description: input.description?.trim() || '待补充职位详情。',
    province: input.province,
    district: input.district,
    experienceRequirement: input.experienceRequirement,
    educationRequirement: input.educationRequirement,
    accessibilityTags: input.accessibilityTags ?? [],
    applications: 0,
    auditStatus: 'draft',
    publishStatus: 'not_published',
    updatedAt: now,
    availableActions: ['view', 'edit', 'submit_for_review'],
  });
  mockJobs.unshift(nextJob);
  return { ...nextJob };
}

export async function submitEnterpriseJobForReview(
  jobId: string,
  sessionContext: EnterpriseJobSessionContext,
): Promise<EnterpriseJobRecord> {
  ensureEnterpriseJobSessionContext(sessionContext);
  if (getJobApiSource() === 'api') {
    return submitEnterpriseJobForReviewFromApi(jobId, sessionContext);
  }

  await waitForMockLatency();
  const jobIndex = mockJobs.findIndex((item) => item.jobId === jobId);
  if (jobIndex < 0) {
    throw new Error('职位不存在或已被删除');
  }

  const nextJob = normalizeEnterpriseJobActions({
    ...mockJobs[jobIndex],
    auditStatus: 'platform_pending',
    publishStatus: 'not_published',
    rejectReason: undefined,
    updatedAt: formatCurrentJobTime(),
  });
  mockJobs[jobIndex] = nextJob;
  return { ...nextJob };
}

export async function publishEnterpriseJob(
  jobId: string,
  sessionContext: EnterpriseJobSessionContext,
): Promise<EnterpriseJobRecord> {
  ensureEnterpriseJobSessionContext(sessionContext);
  if (getJobApiSource() === 'api') {
    return publishEnterpriseJobFromApi(jobId, sessionContext);
  }

  await waitForMockLatency();
  const jobIndex = mockJobs.findIndex((item) => item.jobId === jobId);
  if (jobIndex < 0) {
    throw new Error('职位不存在或已被删除');
  }
  if (mockJobs[jobIndex].auditStatus !== 'approved') {
    throw new Error('仅审核通过职位可上架');
  }

  const nextJob = normalizeEnterpriseJobActions({
    ...mockJobs[jobIndex],
    publishStatus: 'published',
    updatedAt: formatCurrentJobTime(),
  });
  mockJobs[jobIndex] = nextJob;
  return { ...nextJob };
}

export async function unpublishEnterpriseJob(
  jobId: string,
  sessionContext: EnterpriseJobSessionContext,
): Promise<EnterpriseJobRecord> {
  ensureEnterpriseJobSessionContext(sessionContext);
  if (getJobApiSource() === 'api') {
    return unpublishEnterpriseJobFromApi(jobId, sessionContext);
  }

  await waitForMockLatency();
  const jobIndex = mockJobs.findIndex((item) => item.jobId === jobId);
  if (jobIndex < 0) {
    throw new Error('职位不存在或已被删除');
  }

  const nextJob = normalizeEnterpriseJobActions({
    ...mockJobs[jobIndex],
    publishStatus: 'offline',
    updatedAt: formatCurrentJobTime(),
  });
  mockJobs[jobIndex] = nextJob;
  return { ...nextJob };
}

export async function deleteEnterpriseJob(
  jobId: string,
  sessionContext: EnterpriseJobSessionContext,
): Promise<void> {
  ensureEnterpriseJobSessionContext(sessionContext);
  if (getJobApiSource() === 'api') {
    await deleteEnterpriseJobFromApi(jobId, sessionContext);
    return;
  }

  await waitForMockLatency();
  const jobIndex = mockJobs.findIndex((item) => item.jobId === jobId);
  if (jobIndex < 0) {
    throw new Error('职位不存在或已被删除');
  }
  if (!canDeleteEnterpriseJobRecord(mockJobs[jobIndex])) {
    throw new Error('待审核或已上架职位不可删除');
  }

  mockJobs.splice(jobIndex, 1);
}

function formatCurrentJobTime(): string {
  const date = new Date();
  const pad = (part: number) => String(part).padStart(2, '0');
  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
  ].join('-') + ` ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function waitForMockLatency(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, 180);
  });
}

async function listMockEnterpriseJobs(query: EnterpriseJobListQuery): Promise<EnterpriseJobListResult> {
  await waitForMockLatency();
  const keyword = query.keyword?.trim();
  const items = mockJobs.filter((job) => {
    const matchesKeyword = keyword
      ? [job.title, job.city, job.workAddress].some((value) => value.includes(keyword))
      : true;
    const matchesAudit = query.auditStatus ? job.auditStatus === query.auditStatus : true;
    const matchesPublish = query.publishStatus ? job.publishStatus === query.publishStatus : true;
    return matchesKeyword && matchesAudit && matchesPublish;
  });

  const offset = (query.page - 1) * query.pageSize;
  return {
    items: items.slice(offset, offset + query.pageSize),
    total: items.length,
    page: query.page,
    pageSize: query.pageSize,
    apiReady: false,
  };
}

async function getMockEnterpriseJob(jobId: string): Promise<EnterpriseJobRecord> {
  await waitForMockLatency();
  const job = mockJobs.find((item) => item.jobId === jobId);
  if (!job) {
    throw new Error('职位不存在或已被删除');
  }

  return { ...job };
}

function isLocalDevelopmentJobFallbackEnabled(): boolean {
  return process.env.NODE_ENV !== 'production'
    && !process.env.NEXT_PUBLIC_API_BASE_URL
    && !process.env.NEXT_PUBLIC_NUANYI_API_BASE_URL;
}
