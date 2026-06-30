'use client';

import { AuditStatus, AuditType, auditStatusMeta } from '@nuanyi/shared-kernel';

export type JobAuditStatus =
  | AuditStatus.PlatformPending
  | AuditStatus.RiskReview
  | AuditStatus.Approved
  | AuditStatus.Rejected;

export type JobListingStatus = 'draft' | 'pending' | 'online' | 'offline';
export type JobPostingApiStatus =
  | 'draft'
  | 'pending_audit'
  | 'audit_rejected'
  | 'approved'
  | 'published'
  | 'offline';

export type JobAuditRow = {
  auditTaskId: string;
  jobId: string;
  jobTitle: string;
  companyName: string;
  auditStatus: JobAuditStatus;
  listingStatus: JobListingStatus;
  submittedAt: string;
  latestUpdatedAt: string;
  riskResult: string;
};

export type JobAuditDetail = JobAuditRow & {
  experienceRequirement: string;
  educationRequirement: string;
  salaryMin: string;
  salaryMax: string;
  headcount: string;
  workProvince: string;
  workCity: string;
  workDistrict: string;
  jobTags: string[];
  accessibilityTags: string[];
  jobContent: string;
  workAddress: string;
  latitude: string;
  longitude: string;
  companyInfo: string;
  rejectReason?: string;
};

export type JobAuditLogItem = {
  operation: string;
  time: string;
  remark: string;
};

export type JobAuditLogDetail = {
  auditTaskId: string;
  profile: {
    jobTitle: string;
    companyName: string;
  };
  logs: JobAuditLogItem[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
  };
};

export type JobAuditTabKey = 'pending' | 'all' | 'approved' | 'rejected' | 'risk';

type ApiResponseEnvelope<T> = {
  success: true;
  data: T;
};

type ApiErrorBody = {
  success?: false;
  message?: string | string[];
  error?: string;
  statusCode?: number;
};

type PageResponseDto<TItem> = {
  items: TItem[];
  pagination: {
    page: number;
    pageSize: number;
    total?: number;
    totalItems?: number;
    totalPages?: number;
  };
};

export type JobPostingAuditTaskDto = {
  auditTaskId: string;
  auditType: AuditType.JobPosting;
  jobId: string;
  title: string;
  jobTitle?: string;
  companyName: string;
  auditStatus?: string;
  status: JobPostingApiStatus | JobAuditStatus;
  listingStatus?: string;
  submittedAt: string;
  latestUpdatedAt?: string;
  riskResult?: string;
};

export type JobPostingAuditTaskDetailDto = JobPostingAuditTaskDto & {
  description?: string;
  jobDescription?: string;
  job_description?: string;
  address?: string;
  workAddress?: string;
  work_address?: string;
  latitude?: number | string;
  longitude?: number | string;
  salaryMin?: number | string;
  salaryMax?: number | string;
  salary_min?: number | string;
  salary_max?: number | string;
  headcount?: number | string;
  experienceRequirement?: string;
  experience_requirement?: string;
  educationRequirement?: string;
  education_requirement?: string;
  jobTags?: string[];
  job_tags?: string[];
  accessibilityTags?: string[];
  accessibility_tags?: string[];
  workProvince?: string;
  workCity?: string;
  workDistrict?: string;
  work_province?: string;
  work_city?: string;
  work_district?: string;
  job?: {
    content?: string;
    description?: string;
    jobDescription?: string;
    job_description?: string;
    workAddress?: string;
    address?: string;
    work_address?: string;
    latitude?: number | string;
    longitude?: number | string;
    salaryMin?: number | string;
    salaryMax?: number | string;
    salary_min?: number | string;
    salary_max?: number | string;
    headcount?: number | string;
    experienceRequirement?: string;
    experience_requirement?: string;
    educationRequirement?: string;
    education_requirement?: string;
    jobTags?: string[];
    job_tags?: string[];
    accessibilityTags?: string[];
    accessibility_tags?: string[];
    workProvince?: string;
    workCity?: string;
    workDistrict?: string;
    work_province?: string;
    work_city?: string;
    work_district?: string;
  };
  company?: {
    companyName?: string;
    companyShortName?: string;
    unifiedSocialCreditCode?: string;
  };
  rejectReason?: string;
};

type MockJobAuditTask = JobPostingAuditTaskDetailDto & {
  logs: JobPostingAuditLogDetailDto['logs'];
};

export type JobPostingAuditLogDetailDto = {
  auditTaskId?: string;
  profile?: {
    title?: string;
    jobTitle?: string;
    companyName?: string;
  };
  logs?: Array<{
    operation?: string;
    time?: string;
    remark?: string | null;
  }>;
  pagination?: {
    page?: number;
    pageSize?: number;
    total?: number;
    totalItems?: number;
    totalPages?: number;
  };
};

export const jobAuditApiEndpoints = {
  list: 'GET /api/v1/admin/job-posting-audit-tasks',
  detail: 'GET /api/v1/admin/job-posting-audit-tasks/:auditTaskId',
  review: 'POST /api/v1/admin/job-posting-audit-tasks/:auditTaskId/reviews',
  logs: 'GET /api/v1/admin/job-posting-audit-tasks/:auditTaskId/logs',
} as const;

export const ADMIN_SESSION_ACCOUNT_HEADER = 'x-admin-session-account-id';
const DEMO_ADMIN_SESSION_ACCOUNT_ID = 'platform-auditor-demo';
const JOB_AUDIT_API_SOURCE = process.env.NEXT_PUBLIC_JOB_AUDIT_API_SOURCE;

const mockJobAuditTasks: MockJobAuditTask[] = [
  {
    auditTaskId: 'job-audit-task-1001',
    auditType: AuditType.JobPosting,
    jobId: 'job-1001',
    title: '客服专员（可远程）',
    jobTitle: '客服专员（可远程）',
    companyName: '暖益科技有限公司',
    status: AuditStatus.PlatformPending,
    listingStatus: 'pending',
    submittedAt: '2026-06-30T09:10:00.000Z',
    latestUpdatedAt: '2026-06-30T09:20:00.000Z',
    riskResult: '未命中高风险词',
    salaryMin: 5000,
    salaryMax: 7500,
    headcount: 3,
    experienceRequirement: '1-3 年',
    educationRequirement: '大专及以上',
    jobTags: ['客服支持', '远程办公'],
    accessibilityTags: ['远程协作', '弹性工时'],
    workProvince: '上海市',
    workCity: '上海市',
    workDistrict: '浦东新区',
    job: {
      content: '负责平台用户咨询、企业入驻咨询和服务跟进，支持远程办公。',
      workAddress: '上海市浦东新区张江路 88 号',
      latitude: '31.2071',
      longitude: '121.6089',
    },
    company: {
      companyName: '暖益科技有限公司',
      companyShortName: '暖益科技',
      unifiedSocialCreditCode: '91310000MA1K000001',
    },
    logs: [
      { operation: '企业提交审核', time: '2026-06-30T09:10:00.000Z', remark: '' },
    ],
  },
  {
    auditTaskId: 'job-audit-task-1002',
    auditType: AuditType.JobPosting,
    jobId: 'job-1002',
    title: '数据标注员',
    jobTitle: '数据标注员',
    companyName: '上海扶梦信息服务有限公司',
    status: AuditStatus.RiskReview,
    listingStatus: 'pending',
    submittedAt: '2026-06-29T16:35:00.000Z',
    latestUpdatedAt: '2026-06-29T17:00:00.000Z',
    riskResult: '命中敏感词，需人工复核',
    salaryMin: 4500,
    salaryMax: 6500,
    headcount: 5,
    experienceRequirement: '经验不限',
    educationRequirement: '高中及以上',
    jobTags: ['数据标注', '质量复核'],
    accessibilityTags: ['无障碍工位', '辅助软件'],
    workProvince: '上海市',
    workCity: '上海市',
    workDistrict: '徐汇区',
    job: {
      content: '负责图文数据标注、质量复核和标注结果整理。',
      workAddress: '上海市徐汇区漕溪北路 18 号',
      latitude: '31.1936',
      longitude: '121.4375',
    },
    company: {
      companyName: '上海扶梦信息服务有限公司',
      companyShortName: '扶梦信息',
      unifiedSocialCreditCode: '91310000MA1K000002',
    },
    logs: [
      { operation: '企业提交审核', time: '2026-06-29T16:35:00.000Z', remark: '' },
      { operation: '风控标记复核', time: '2026-06-29T17:00:00.000Z', remark: '职位描述命中敏感词' },
    ],
  },
  {
    auditTaskId: 'job-audit-task-1003',
    auditType: AuditType.JobPosting,
    jobId: 'job-1003',
    title: '无障碍测试工程师',
    jobTitle: '无障碍测试工程师',
    companyName: '上海启明软件有限公司',
    status: AuditStatus.Approved,
    listingStatus: 'online',
    submittedAt: '2026-06-28T10:00:00.000Z',
    latestUpdatedAt: '2026-06-28T11:20:00.000Z',
    riskResult: '未命中异常风险',
    salaryMin: 9000,
    salaryMax: 13000,
    headcount: 2,
    experienceRequirement: '3-5 年',
    educationRequirement: '本科及以上',
    jobTags: ['无障碍测试', 'Web 测试'],
    accessibilityTags: ['无障碍办公', '辅助设备'],
    workProvince: '上海市',
    workCity: '上海市',
    workDistrict: '杨浦区',
    job: {
      content: '负责 Web 和小程序无障碍体验测试，输出问题清单和修复建议。',
      workAddress: '上海市杨浦区国定路 335 号',
      latitude: '31.3015',
      longitude: '121.5082',
    },
    company: {
      companyName: '上海启明软件有限公司',
      companyShortName: '启明软件',
      unifiedSocialCreditCode: '91310000MA1K000003',
    },
    logs: [
      { operation: '企业提交审核', time: '2026-06-28T10:00:00.000Z', remark: '' },
      { operation: '平台审核通过', time: '2026-06-28T11:20:00.000Z', remark: '' },
    ],
  },
  {
    auditTaskId: 'job-audit-task-1004',
    auditType: AuditType.JobPosting,
    jobId: 'job-1004',
    title: '仓储分拣员',
    jobTitle: '仓储分拣员',
    companyName: '苏州安心物流有限公司',
    status: AuditStatus.Rejected,
    listingStatus: 'offline',
    submittedAt: '2026-06-27T14:20:00.000Z',
    latestUpdatedAt: '2026-06-27T15:05:00.000Z',
    riskResult: '岗位描述缺少无障碍适配说明',
    rejectReason: '请补充工作强度、辅助设备和岗位适配说明',
    salaryMin: 4000,
    salaryMax: 5500,
    headcount: 8,
    experienceRequirement: '经验不限',
    educationRequirement: '初中及以上',
    jobTags: ['仓储分拣', '打包入库'],
    accessibilityTags: [],
    workProvince: '江苏省',
    workCity: '苏州市',
    workDistrict: '工业园区',
    job: {
      content: '负责仓库商品分拣、打包和入库辅助工作。',
      workAddress: '苏州市工业园区星湖街 328 号',
      latitude: '31.3174',
      longitude: '120.7062',
    },
    company: {
      companyName: '苏州安心物流有限公司',
      companyShortName: '安心物流',
      unifiedSocialCreditCode: '91320594MA1K000004',
    },
    logs: [
      { operation: '企业提交审核', time: '2026-06-27T14:20:00.000Z', remark: '' },
      { operation: '平台审核驳回', time: '2026-06-27T15:05:00.000Z', remark: '请补充工作强度、辅助设备和岗位适配说明' },
    ],
  },
  {
    auditTaskId: 'job-audit-task-stale',
    auditType: AuditType.JobPosting,
    jobId: 'job-stale',
    title: '状态已变化演示职位',
    jobTitle: '状态已变化演示职位',
    companyName: '杭州同路科技有限公司',
    status: AuditStatus.PlatformPending,
    listingStatus: 'pending',
    submittedAt: '2026-06-30T08:30:00.000Z',
    latestUpdatedAt: '2026-06-30T08:50:00.000Z',
    riskResult: '用于演示 409 状态已变化提示',
    salaryMin: 6000,
    salaryMax: 9000,
    headcount: 1,
    experienceRequirement: '1-3 年',
    educationRequirement: '大专及以上',
    jobTags: ['流程演示'],
    accessibilityTags: ['远程协作'],
    workProvince: '浙江省',
    workCity: '杭州市',
    workDistrict: '西湖区',
    job: {
      content: '用于页面验收状态已变化提示，不代表真实业务任务。',
      workAddress: '杭州市西湖区文三路 90 号',
      latitude: '30.2767',
      longitude: '120.1275',
    },
    company: {
      companyName: '杭州同路科技有限公司',
      companyShortName: '同路科技',
      unifiedSocialCreditCode: '91330106MA1K000005',
    },
    logs: [
      { operation: '企业提交审核', time: '2026-06-30T08:30:00.000Z', remark: '' },
      { operation: '状态变化演示', time: '2026-06-30T08:50:00.000Z', remark: '点击通过或驳回会返回 409' },
    ],
  },
];


export class JobAuditApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'JobAuditApiError';
  }
}

function getApiBaseUrl() {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, '') ?? '';

  if (baseUrl.endsWith('/api/v1')) {
    return baseUrl.slice(0, -3);
  }

  return baseUrl;
}

function buildApiUrl(path: string) {
  return `${getApiBaseUrl()}${path}`;
}

function getAdminSessionAccountId() {
  return process.env.NEXT_PUBLIC_ADMIN_SESSION_ACCOUNT_ID ?? DEMO_ADMIN_SESSION_ACCOUNT_ID;
}

async function readErrorMessage(response: Response) {
  try {
    const body = (await response.json()) as ApiErrorBody;

    if (Array.isArray(body.message)) {
      return body.message.join('；');
    }

    return body.message ?? body.error ?? `请求失败（${response.status}）`;
  } catch {
    return `请求失败（${response.status}）`;
  }
}

function isApiResponseEnvelope<T>(value: unknown): value is ApiResponseEnvelope<T> {
  return (
    typeof value === 'object' &&
    value !== null &&
    'success' in value &&
    'data' in value &&
    (value as { success?: unknown }).success === true
  );
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(buildApiUrl(path), {
    ...init,
    headers: {
      ...(init?.body ? { 'content-type': 'application/json' } : {}),
      ...init?.headers,
    },
  });

  if (!response.ok) {
    throw new JobAuditApiError(await readErrorMessage(response), response.status);
  }

  const body = (await response.json()) as unknown;

  if (!isApiResponseEnvelope<T>(body)) {
    throw new JobAuditApiError('接口响应格式错误：缺少 success/data 包裹', 502);
  }

  return body.data;
}

function padDatePart(value: number) {
  return String(value).padStart(2, '0');
}

function formatBusinessDateTime(value?: string) {
  if (!value) {
    return '-';
  }

  const date = new Date(value);
  if (!Number.isNaN(date.getTime())) {
    return [
      date.getFullYear(),
      padDatePart(date.getMonth() + 1),
      padDatePart(date.getDate()),
    ].join('-') + ` ${[
      padDatePart(date.getHours()),
      padDatePart(date.getMinutes()),
      padDatePart(date.getSeconds()),
    ].join(':')}`;
  }

  return value.replace('T', ' ').replace(/\.\d{3}Z$/, '').replace(/Z$/, '');
}

function getAuditStatus(task: JobPostingAuditTaskDto): JobAuditStatus {
  const value = task.status ?? task.auditStatus;

  if (value === AuditStatus.PlatformPending) {
    return AuditStatus.PlatformPending;
  }

  if (value === AuditStatus.RiskReview) {
    return AuditStatus.RiskReview;
  }

  if (value === AuditStatus.Approved) {
    return AuditStatus.Approved;
  }

  if (value === AuditStatus.Rejected) {
    return AuditStatus.Rejected;
  }

  if (value === 'pending_audit') {
    return AuditStatus.PlatformPending;
  }

  if (value === 'audit_rejected') {
    return AuditStatus.Rejected;
  }

  if (value === 'published') {
    return AuditStatus.Approved;
  }

  return AuditStatus.PlatformPending;
}

function getListingStatus(value?: string): JobListingStatus {
  if (value === 'published') {
    return 'online';
  }

  if (value === 'online' || value === 'offline' || value === 'pending' || value === 'draft') {
    return value;
  }

  return 'pending';
}

function formatOptionalValue(value?: number | string) {
  if (value === undefined || value === null || value === '') {
    return '-';
  }

  return String(value);
}

function getStringList(primary?: string[], fallback?: string[]) {
  if (Array.isArray(primary)) {
    return primary.filter(Boolean);
  }

  if (Array.isArray(fallback)) {
    return fallback.filter(Boolean);
  }

  return [];
}

export function mapJobPostingAuditTaskForDisplay(task: JobPostingAuditTaskDto): JobAuditRow {
  return {
    auditTaskId: task.auditTaskId,
    jobId: task.jobId,
    jobTitle: task.title ?? task.jobTitle ?? '未命名职位',
    companyName: task.companyName,
    auditStatus: getAuditStatus(task),
    listingStatus: getListingStatus(task.listingStatus ?? task.status),
    submittedAt: formatBusinessDateTime(task.submittedAt),
    latestUpdatedAt: formatBusinessDateTime(task.latestUpdatedAt ?? task.submittedAt),
    riskResult: task.riskResult ?? '暂无风控结果',
  };
}

export function mapJobPostingAuditDetailForDisplay(task: JobPostingAuditTaskDetailDto): JobAuditDetail {
  const row = mapJobPostingAuditTaskForDisplay(task);
  const job = task.job;
  const companyInfo = [
    task.company?.companyName ?? task.companyName,
    task.company?.companyShortName,
    task.company?.unifiedSocialCreditCode,
  ].filter(Boolean).join(' / ');

  return {
    ...row,
    experienceRequirement: task.experienceRequirement ?? task.experience_requirement ?? job?.experienceRequirement ?? job?.experience_requirement ?? '-',
    educationRequirement: task.educationRequirement ?? task.education_requirement ?? job?.educationRequirement ?? job?.education_requirement ?? '-',
    salaryMin: formatOptionalValue(task.salaryMin ?? task.salary_min ?? job?.salaryMin ?? job?.salary_min),
    salaryMax: formatOptionalValue(task.salaryMax ?? task.salary_max ?? job?.salaryMax ?? job?.salary_max),
    headcount: formatOptionalValue(task.headcount ?? job?.headcount),
    workProvince: task.workProvince ?? task.work_province ?? job?.workProvince ?? job?.work_province ?? '-',
    workCity: task.workCity ?? task.work_city ?? job?.workCity ?? job?.work_city ?? '-',
    workDistrict: task.workDistrict ?? task.work_district ?? job?.workDistrict ?? job?.work_district ?? '-',
    jobTags: getStringList(task.jobTags ?? task.job_tags, job?.jobTags ?? job?.job_tags),
    accessibilityTags: getStringList(task.accessibilityTags ?? task.accessibility_tags, job?.accessibilityTags ?? job?.accessibility_tags),
    jobContent: task.description ?? task.jobDescription ?? task.job_description ?? job?.content ?? job?.description ?? job?.jobDescription ?? job?.job_description ?? '详情接口暂未返回职位内容',
    workAddress: task.address ?? task.workAddress ?? task.work_address ?? job?.workAddress ?? job?.address ?? job?.work_address ?? '详情接口暂未返回职位工作地址',
    latitude: task.latitude === undefined
      ? job?.latitude === undefined ? '-' : String(job.latitude)
      : String(task.latitude),
    longitude: task.longitude === undefined
      ? job?.longitude === undefined ? '-' : String(job.longitude)
      : String(task.longitude),
    companyInfo: companyInfo || task.companyName,
    rejectReason: task.rejectReason,
  };
}

function buildReviewRequestInit(result: 'approved' | 'rejected', rejectReason?: string): RequestInit {
  // 审核人只通过统一 header/session 边界进入，页面不把 reviewerId 写进 body。
  return {
    method: 'POST',
    headers: {
      [ADMIN_SESSION_ACCOUNT_HEADER]: getAdminSessionAccountId(),
    },
    body: JSON.stringify({ result, ...(rejectReason ? { rejectReason } : {}) }),
  };
}

export function mapJobPostingAuditLogForDisplay(
  auditTaskId: string,
  detail: JobPostingAuditLogDetailDto,
  query: { page: number; pageSize: number },
): JobAuditLogDetail {
  if (!Array.isArray(detail.logs)) {
    throw new JobAuditApiError('日志接口响应格式错误：缺少 logs 列表', 502);
  }

  return {
    auditTaskId: detail.auditTaskId ?? auditTaskId,
    profile: {
      jobTitle: detail.profile?.title ?? detail.profile?.jobTitle ?? '-',
      companyName: detail.profile?.companyName ?? '-',
    },
    logs: detail.logs.map((log) => ({
      operation: log.operation ?? '-',
      time: formatBusinessDateTime(log.time),
      remark: log.remark || '-',
    })),
    pagination: {
      page: detail.pagination?.page ?? query.page,
      pageSize: detail.pagination?.pageSize ?? query.pageSize,
      total: detail.pagination?.totalItems ?? detail.pagination?.total ?? detail.logs.length,
    },
  };
}

export const jobAuditStatusLabelMap: Record<JobAuditStatus, string> = {
  [AuditStatus.PlatformPending]: auditStatusMeta[AuditStatus.PlatformPending].label,
  [AuditStatus.RiskReview]: auditStatusMeta[AuditStatus.RiskReview].label,
  [AuditStatus.Approved]: auditStatusMeta[AuditStatus.Approved].label,
  [AuditStatus.Rejected]: auditStatusMeta[AuditStatus.Rejected].label,
};

export const jobListingStatusLabelMap: Record<JobListingStatus, string> = {
  draft: '未上架',
  pending: '待上架',
  online: '已上架',
  offline: '已下架',
};

function shouldUseMockAdapter() {
  return JOB_AUDIT_API_SOURCE !== 'api';
}

function cloneMockTask(task: MockJobAuditTask): MockJobAuditTask {
  return {
    ...task,
    job: task.job ? { ...task.job } : undefined,
    company: task.company ? { ...task.company } : undefined,
    logs: task.logs?.map((log) => ({ ...log })) ?? [],
  };
}

async function waitForMockLatency() {
  await new Promise((resolve) => window.setTimeout(resolve, 120));
}

function getMockTask(auditTaskId: string) {
  const task = mockJobAuditTasks.find((item) => item.auditTaskId === auditTaskId);

  if (!task) {
    throw new JobAuditApiError('职位审核任务不存在或已被删除', 404);
  }

  return task;
}

function assertMockTaskReviewable(task: MockJobAuditTask) {
  if (task.auditTaskId === 'job-audit-task-stale') {
    throw new JobAuditApiError('当前审核任务状态已变化，请刷新列表后查看可用操作', 409);
  }

  const status = getAuditStatus(task);
  if (!canApproveJob(status) || !canRejectJob(status)) {
    throw new JobAuditApiError('当前审核任务已不可重复审核', 409);
  }
}

function appendMockLog(task: MockJobAuditTask, operation: string, remark = '') {
  task.logs = [
    ...(task.logs ?? []),
    {
      operation,
      time: new Date().toISOString(),
      remark,
    },
  ];
}

function filterRowsByTab(rows: JobAuditRow[], tab: JobAuditTabKey) {
  if (tab === 'all') {
    return rows;
  }

  const tabStatusMap: Record<Exclude<JobAuditTabKey, 'all'>, JobAuditStatus> = {
    pending: AuditStatus.PlatformPending,
    risk: AuditStatus.RiskReview,
    approved: AuditStatus.Approved,
    rejected: AuditStatus.Rejected,
  };

  return rows.filter((row) => row.auditStatus === tabStatusMap[tab]);
}

function getApiStatusParam(tab?: JobAuditTabKey) {
  if (!tab || tab === 'all') {
    return null;
  }

  const apiStatusMap: Record<Exclude<JobAuditTabKey, 'all'>, string> = {
    pending: 'pending_audit',
    risk: 'risk_review',
    approved: 'approved',
    rejected: 'audit_rejected',
  };

  return apiStatusMap[tab];
}

async function mockList(query: { tab?: JobAuditTabKey } = {}) {
  await waitForMockLatency();

  const rows = mockJobAuditTasks
    .map((task) => mapJobPostingAuditTaskForDisplay(cloneMockTask(task)))
    .sort((current, next) => next.latestUpdatedAt.localeCompare(current.latestUpdatedAt));

  return filterRowsByTab(rows, query.tab ?? 'all');
}

async function mockDetail(auditTaskId: string) {
  await waitForMockLatency();

  return mapJobPostingAuditDetailForDisplay(cloneMockTask(getMockTask(auditTaskId)));
}

async function mockReview(auditTaskId: string, result: 'approved' | 'rejected', rejectReason?: string) {
  await waitForMockLatency();

  const task = getMockTask(auditTaskId);
  assertMockTaskReviewable(task);

  task.status = result === 'approved' ? AuditStatus.Approved : AuditStatus.Rejected;
  task.listingStatus = result === 'approved' ? 'pending' : 'offline';
  task.rejectReason = result === 'rejected' ? rejectReason : undefined;
  task.latestUpdatedAt = new Date().toISOString();
  appendMockLog(task, result === 'approved' ? '平台审核通过' : '平台审核驳回', rejectReason);

  return mapJobPostingAuditTaskForDisplay(cloneMockTask(task));
}

async function mockLogDetail(auditTaskId: string, query: { page?: number; pageSize?: number } = {}) {
  await waitForMockLatency();

  const task = getMockTask(auditTaskId);
  const page = query.page ?? 1;
  const pageSize = query.pageSize ?? 10;
  const logs = (task.logs ?? []).slice((page - 1) * pageSize, page * pageSize);

  return mapJobPostingAuditLogForDisplay(
    auditTaskId,
    {
      auditTaskId,
      profile: {
        jobTitle: task.jobTitle,
        companyName: task.companyName,
      },
      logs,
      pagination: {
        page,
        pageSize,
        total: task.logs?.length ?? 0,
      },
    },
    { page, pageSize },
  );
}

export function canApproveJob(status: JobAuditStatus) {
  return status === AuditStatus.PlatformPending || status === AuditStatus.RiskReview;
}

export function canRejectJob(status: JobAuditStatus) {
  return status === AuditStatus.PlatformPending || status === AuditStatus.RiskReview;
}

export const jobAuditApi = {
  async list(query: { tab?: JobAuditTabKey } = {}) {
    if (shouldUseMockAdapter()) {
      return mockList(query);
    }

    const params = new URLSearchParams();
    const statusParam = getApiStatusParam(query.tab);

    if (statusParam) {
      params.set('status', statusParam);
    }

    const queryString = params.toString();
    const page = await requestJson<PageResponseDto<JobPostingAuditTaskDto>>(
      `/api/v1/admin/job-posting-audit-tasks${queryString ? `?${queryString}` : ''}`,
    );

    return page.items.map(mapJobPostingAuditTaskForDisplay);
  },

  async detail(auditTaskId: string) {
    if (shouldUseMockAdapter()) {
      return mockDetail(auditTaskId);
    }

    const task = await requestJson<JobPostingAuditTaskDetailDto>(
      `/api/v1/admin/job-posting-audit-tasks/${encodeURIComponent(auditTaskId)}`,
    );

    return mapJobPostingAuditDetailForDisplay(task);
  },

  async approve(auditTaskId: string) {
    if (shouldUseMockAdapter()) {
      return mockReview(auditTaskId, 'approved');
    }

    const task = await requestJson<JobPostingAuditTaskDto>(
      `/api/v1/admin/job-posting-audit-tasks/${encodeURIComponent(auditTaskId)}/reviews`,
      buildReviewRequestInit('approved'),
    );

    return mapJobPostingAuditTaskForDisplay(task);
  },

  async reject(auditTaskId: string, rejectReason: string) {
    if (shouldUseMockAdapter()) {
      return mockReview(auditTaskId, 'rejected', rejectReason);
    }

    const task = await requestJson<JobPostingAuditTaskDto>(
      `/api/v1/admin/job-posting-audit-tasks/${encodeURIComponent(auditTaskId)}/reviews`,
      buildReviewRequestInit('rejected', rejectReason),
    );

    return mapJobPostingAuditTaskForDisplay(task);
  },

  async logDetail(auditTaskId: string, query: { page?: number; pageSize?: number } = {}) {
    if (shouldUseMockAdapter()) {
      return mockLogDetail(auditTaskId, query);
    }

    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 10;
    const detail = await requestJson<JobPostingAuditLogDetailDto>(
      `/api/v1/admin/job-posting-audit-tasks/${encodeURIComponent(auditTaskId)}/logs?page=${page}&pageSize=${pageSize}`,
    );

    return mapJobPostingAuditLogForDisplay(auditTaskId, detail, { page, pageSize });
  },
};
