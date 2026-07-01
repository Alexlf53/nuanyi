import type { CompanyAuthStatus, EnterpriseSession } from '@nuanyi/shared-kernel';

export type EnterpriseJobAuditStatus = 'draft' | 'platform_pending' | 'approved' | 'rejected';
export type EnterpriseJobPublishStatus = 'not_published' | 'published' | 'offline';
export type EnterpriseJobSalaryMode = 'range' | 'negotiable';
export const enterpriseJobSalaryMaxValue = 999999;
export const enterpriseJobSalaryMonthsOptions = Array.from({ length: 13 }, (_, index) => 12 + index);
export const enterpriseJobDefaultSalaryMonths = 12;
export interface EnterpriseJobSalaryRange {
  min: number;
  max: number;
  months: number;
}
export type EnterpriseJobAction =
  | 'view'
  | 'edit'
  | 'save_draft'
  | 'submit_for_review'
  | 'publish'
  | 'unpublish'
  | 'delete';

export interface EnterpriseJobListQuery {
  keyword?: string;
  auditStatus?: EnterpriseJobAuditStatus;
  publishStatus?: EnterpriseJobPublishStatus;
  page: number;
  pageSize: number;
}

export interface EnterpriseJobRecord {
  jobId: string;
  title: string;
  city: string;
  province?: string;
  district?: string;
  salaryText: string;
  salaryMode?: EnterpriseJobSalaryMode;
  salaryRange?: EnterpriseJobSalaryRange;
  salaryNegotiable?: boolean;
  salaryMin?: number;
  salaryMax?: number;
  workAddress: string;
  description: string;
  experienceRequirement?: string;
  educationRequirement?: string;
  accessibilityTags?: string[];
  applications: number;
  auditStatus: EnterpriseJobAuditStatus;
  publishStatus: EnterpriseJobPublishStatus;
  updatedAt: string;
  availableActions: EnterpriseJobAction[];
  rejectReason?: string;
}

export interface EnterpriseJobListResult {
  items: EnterpriseJobRecord[];
  total: number;
  apiReady: boolean;
}

export type EnterpriseJobDraftInput = Partial<
  Pick<
    EnterpriseJobRecord,
    | 'jobId'
    | 'title'
    | 'city'
    | 'province'
    | 'district'
    | 'salaryText'
    | 'salaryMode'
    | 'salaryRange'
    | 'salaryNegotiable'
    | 'salaryMin'
    | 'salaryMax'
    | 'workAddress'
    | 'description'
    | 'experienceRequirement'
    | 'educationRequirement'
    | 'accessibilityTags'
  >
>;

export interface EnterpriseJobSessionContext {
  companyId: string;
  companyName: string;
  companyAuthStatus: CompanyAuthStatus;
  accountId: string;
}

type EnterpriseJobApiSource = 'mock' | 'api';
type EnterpriseJobApiStatus = 'draft' | 'pending_audit' | 'audit_rejected' | 'approved' | 'published' | 'offline';
type EnterpriseJobApiSalaryMode = 'range' | 'negotiable';

interface EnterpriseJobApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code?: string;
    message?: string;
    details?: unknown;
  };
}

interface EnterpriseJobApiRecord {
  jobId?: string;
  id?: string;
  title?: string;
  city?: string;
  salaryMode?: EnterpriseJobApiSalaryMode;
  salaryText?: string;
  salaryRange?: Partial<EnterpriseJobSalaryRange>;
  salaryNegotiable?: boolean;
  salaryMin?: number;
  salaryMax?: number;
  experienceRequirement?: string;
  educationRequirement?: string;
  accessibilityTags?: string[];
  province?: string;
  district?: string;
  workAddress?: string;
  address?: string;
  description?: string;
  applications?: number;
  applicationCount?: number;
  status?: EnterpriseJobApiStatus;
  jobStatus?: EnterpriseJobApiStatus;
  updatedAt?: string;
  rejectReason?: string;
}

interface EnterpriseJobApiListData {
  items?: EnterpriseJobApiRecord[];
  total?: number;
}

interface EnterpriseJobApiDraftInput {
  jobId?: string;
  title: string;
  city: string;
  salaryMode: EnterpriseJobApiSalaryMode;
  salaryRange?: EnterpriseJobSalaryRange;
  salaryMin?: number | null;
  salaryMax?: number | null;
  salaryText?: string;
  experienceRequirement?: string;
  educationRequirement?: string;
  accessibilityTags?: string[];
  province?: string;
  district?: string;
  workAddress: string;
  description: string;
}

const jobApiSource: EnterpriseJobApiSource =
  process.env.NEXT_PUBLIC_ENTERPRISE_JOB_API_SOURCE === 'mock' ? 'mock' : 'api';

const jobApiBaseUrl = normalizeClientApiBaseUrl(
  process.env.NEXT_PUBLIC_API_BASE_URL ?? process.env.NEXT_PUBLIC_NUANYI_API_BASE_URL,
);

const enterpriseSessionHeaders = {
  companyId: 'x-enterprise-session-company-id',
  companyName: 'x-enterprise-session-company-name',
  companyAuthStatus: 'x-enterprise-session-company-auth-status',
  accountId: 'x-enterprise-session-account-id',
} as const;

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
  if (jobApiSource === 'api') {
    return listEnterpriseJobsFromApi(query, sessionContext);
  }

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

  return {
    items,
    total: items.length,
    apiReady: true,
  };
}

export async function getEnterpriseJob(
  jobId: string,
  sessionContext: EnterpriseJobSessionContext,
): Promise<EnterpriseJobRecord> {
  ensureEnterpriseJobSessionContext(sessionContext);
  if (jobApiSource === 'api') {
    const record = await requestEnterpriseJobApi<EnterpriseJobApiRecord>(`/enterprise/jobs/${jobId}`, {
      method: 'GET',
      cache: 'no-store',
      sessionContext,
    });
    return fromEnterpriseJobApiRecord(record);
  }

  await waitForMockLatency();
  const job = mockJobs.find((item) => item.jobId === jobId);
  if (!job) {
    throw new Error('职位不存在或已被删除');
  }
  return { ...job };
}

export async function saveEnterpriseJobDraft(
  input: EnterpriseJobDraftInput,
  sessionContext: EnterpriseJobSessionContext,
): Promise<EnterpriseJobRecord> {
  ensureEnterpriseJobSessionContext(sessionContext);
  if (jobApiSource === 'api') {
    const record = await requestEnterpriseJobApi<EnterpriseJobApiRecord>('/enterprise/jobs/drafts', {
      method: 'POST',
      body: JSON.stringify(toEnterpriseJobApiDraftInput(input)),
      sessionContext,
    });
    return fromEnterpriseJobApiRecord(record);
  }

  await waitForMockLatency();
  const now = formatMockTime();

  if (input.jobId) {
    const jobIndex = mockJobs.findIndex((item) => item.jobId === input.jobId);
    if (jobIndex < 0) {
      throw new Error('职位不存在或已被删除');
    }
    const current = mockJobs[jobIndex];
    const salaryMode = resolveEnterpriseJobSalaryMode(input);
    const salaryRange = normalizeEnterpriseJobSalaryRange(input);
    const nextJob = normalizeActions({
      ...current,
      ...input,
      salaryMode,
      salaryRange,
      salaryNegotiable: salaryMode === 'negotiable',
      salaryMin: salaryRange?.min,
      salaryMax: salaryRange?.max,
      // 已上架职位编辑保存草稿不改当前公开状态；提交审核时再按 P0 规则从小程序下架。
      auditStatus: current.auditStatus === 'approved' ? current.auditStatus : 'draft',
      updatedAt: now,
    });
    mockJobs[jobIndex] = nextJob;
    return { ...nextJob };
  }

  const salaryMode = resolveEnterpriseJobSalaryMode(input);
  const salaryRange = normalizeEnterpriseJobSalaryRange(input);
  const nextJob = normalizeActions({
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
  if (jobApiSource === 'api') {
    const record = await requestEnterpriseJobApi<EnterpriseJobApiRecord>(`/enterprise/jobs/${jobId}/submit`, {
      method: 'POST',
      sessionContext,
    });
    return fromEnterpriseJobApiRecord(record);
  }

  await waitForMockLatency();
  const jobIndex = mockJobs.findIndex((item) => item.jobId === jobId);
  if (jobIndex < 0) {
    throw new Error('职位不存在或已被删除');
  }

  const nextJob = normalizeActions({
    ...mockJobs[jobIndex],
    auditStatus: 'platform_pending',
    publishStatus: 'not_published',
    rejectReason: undefined,
    updatedAt: formatMockTime(),
  });
  mockJobs[jobIndex] = nextJob;
  return { ...nextJob };
}

export async function publishEnterpriseJob(
  jobId: string,
  sessionContext: EnterpriseJobSessionContext,
): Promise<EnterpriseJobRecord> {
  ensureEnterpriseJobSessionContext(sessionContext);
  if (jobApiSource === 'api') {
    const record = await requestEnterpriseJobApi<EnterpriseJobApiRecord>(`/enterprise/jobs/${jobId}/publish`, {
      method: 'POST',
      sessionContext,
    });
    return fromEnterpriseJobApiRecord(record);
  }

  await waitForMockLatency();
  const jobIndex = mockJobs.findIndex((item) => item.jobId === jobId);
  if (jobIndex < 0) {
    throw new Error('职位不存在或已被删除');
  }
  if (mockJobs[jobIndex].auditStatus !== 'approved') {
    throw new Error('仅审核通过职位可上架');
  }

  const nextJob = normalizeActions({
    ...mockJobs[jobIndex],
    publishStatus: 'published',
    updatedAt: formatMockTime(),
  });
  mockJobs[jobIndex] = nextJob;
  return { ...nextJob };
}

export async function unpublishEnterpriseJob(
  jobId: string,
  sessionContext: EnterpriseJobSessionContext,
): Promise<EnterpriseJobRecord> {
  ensureEnterpriseJobSessionContext(sessionContext);
  if (jobApiSource === 'api') {
    const record = await requestEnterpriseJobApi<EnterpriseJobApiRecord>(`/enterprise/jobs/${jobId}/offline`, {
      method: 'POST',
      sessionContext,
    });
    return fromEnterpriseJobApiRecord(record);
  }

  await waitForMockLatency();
  const jobIndex = mockJobs.findIndex((item) => item.jobId === jobId);
  if (jobIndex < 0) {
    throw new Error('职位不存在或已被删除');
  }

  const nextJob = normalizeActions({
    ...mockJobs[jobIndex],
    publishStatus: 'offline',
    updatedAt: formatMockTime(),
  });
  mockJobs[jobIndex] = nextJob;
  return { ...nextJob };
}

export async function deleteEnterpriseJob(
  jobId: string,
  sessionContext: EnterpriseJobSessionContext,
): Promise<void> {
  ensureEnterpriseJobSessionContext(sessionContext);
  if (jobApiSource === 'api') {
    await requestEnterpriseJobApi<{ deleted: boolean }>(`/enterprise/jobs/${jobId}`, {
      method: 'DELETE',
      sessionContext,
    });
    return;
  }

  await waitForMockLatency();
  const jobIndex = mockJobs.findIndex((item) => item.jobId === jobId);
  if (jobIndex < 0) {
    throw new Error('职位不存在或已被删除');
  }
  const canDeleteJob = canDeleteEnterpriseJobRecord(mockJobs[jobIndex]);
  if (!canDeleteJob) {
    throw new Error('待审核或已上架职位不可删除');
  }

  mockJobs.splice(jobIndex, 1);
}

function ensureEnterpriseJobSessionContext(sessionContext: EnterpriseJobSessionContext) {
  if (
    !sessionContext.companyId
    || !sessionContext.companyName
    || !sessionContext.accountId
    || !sessionContext.companyAuthStatus
  ) {
    throw new Error('企业登录态失效，请重新登录后再操作职位');
  }
}

async function listEnterpriseJobsFromApi(
  query: EnterpriseJobListQuery,
  sessionContext: EnterpriseJobSessionContext,
): Promise<EnterpriseJobListResult> {
  const queryParams = new URLSearchParams({
    page: String(query.page),
    pageSize: String(query.pageSize),
    _: String(Date.now()),
  });

  if (query.keyword?.trim()) {
    queryParams.set('keyword', query.keyword.trim());
  }
  const apiStatus = toEnterpriseJobApiStatusFilter(query);
  if (apiStatus) {
    queryParams.set('status', apiStatus);
  }

  const data = await requestEnterpriseJobApi<EnterpriseJobApiListData | EnterpriseJobApiRecord[]>(
    `/enterprise/jobs?${queryParams.toString()}`,
    {
      method: 'GET',
      cache: 'no-store',
      sessionContext,
    },
  );

  const items = Array.isArray(data) ? data : data.items ?? [];
  return {
    items: items.map(fromEnterpriseJobApiRecord),
    total: Array.isArray(data) ? data.length : data.total ?? items.length,
    apiReady: true,
  };
}

function toEnterpriseJobApiStatusFilter(query: EnterpriseJobListQuery): EnterpriseJobApiStatus | undefined {
  if (query.auditStatus) {
    const auditStatusMap: Record<EnterpriseJobAuditStatus, EnterpriseJobApiStatus> = {
      draft: 'draft',
      platform_pending: 'pending_audit',
      approved: 'approved',
      rejected: 'audit_rejected',
    };
    return auditStatusMap[query.auditStatus];
  }

  if (query.publishStatus) {
    const publishStatusMap: Record<EnterpriseJobPublishStatus, EnterpriseJobApiStatus> = {
      not_published: 'draft',
      published: 'published',
      offline: 'offline',
    };
    return publishStatusMap[query.publishStatus];
  }

  return undefined;
}

function toEnterpriseJobApiDraftInput(input: EnterpriseJobDraftInput): EnterpriseJobApiDraftInput {
  const salaryMode = resolveEnterpriseJobSalaryMode(input);
  const salaryRange = normalizeEnterpriseJobSalaryRange(input);
  const salaryText = salaryMode === 'negotiable' ? '面议' : input.salaryText?.trim();
  if (!input.title?.trim() || !input.city?.trim() || !input.workAddress?.trim() || !input.description?.trim()) {
    throw new Error('请先补齐职位标题、城市、工作地址和职位详情');
  }
  if (
    salaryMode === 'range'
    && !salaryRange
  ) {
    throw new Error('请填写职位薪资范围');
  }

  return {
    jobId: input.jobId,
    title: input.title.trim(),
    city: input.city.trim(),
    salaryMode,
    salaryRange: salaryMode === 'range' ? salaryRange : undefined,
    // 兼容当前 API 主线；新契约稳定后以 salaryRange 为准。
    salaryMin: salaryMode === 'range' ? salaryRange?.min : undefined,
    salaryMax: salaryMode === 'range' ? salaryRange?.max : undefined,
    salaryText,
    experienceRequirement: input.experienceRequirement,
    educationRequirement: input.educationRequirement,
    accessibilityTags: input.accessibilityTags,
    province: input.province,
    district: input.district,
    workAddress: input.workAddress.trim(),
    description: input.description.trim(),
  };
}

export function mapEnterpriseJobDraftInputForTypecheck(input: EnterpriseJobDraftInput): EnterpriseJobApiDraftInput {
  return toEnterpriseJobApiDraftInput(input);
}

function resolveEnterpriseJobSalaryMode(input: Pick<EnterpriseJobDraftInput, 'salaryMode' | 'salaryNegotiable'>): EnterpriseJobSalaryMode {
  if (input.salaryMode) {
    return input.salaryMode;
  }

  return input.salaryNegotiable ? 'negotiable' : 'range';
}

function normalizeEnterpriseJobSalaryRange(input: {
  salaryRange?: Partial<EnterpriseJobSalaryRange>;
  salaryMin?: number | null;
  salaryMax?: number | null;
  salaryMode?: EnterpriseJobSalaryMode;
  salaryNegotiable?: boolean;
}): EnterpriseJobSalaryRange | undefined {
  const salaryMode = resolveEnterpriseJobSalaryMode(input);
  if (salaryMode === 'negotiable') {
    return undefined;
  }

  if (
    typeof input.salaryRange?.min === 'number'
    && typeof input.salaryRange.max === 'number'
    && typeof input.salaryRange.months === 'number'
  ) {
    return {
      min: input.salaryRange.min,
      max: input.salaryRange.max,
      months: input.salaryRange.months,
    };
  }

  if (typeof input.salaryMin === 'number' && typeof input.salaryMax === 'number') {
    return {
      min: input.salaryMin,
      max: input.salaryMax,
      months: enterpriseJobDefaultSalaryMonths,
    };
  }

  return undefined;
}

function fromEnterpriseJobApiRecord(record: EnterpriseJobApiRecord): EnterpriseJobRecord {
  const jobId = record.jobId ?? record.id;
  if (!jobId) {
    throw new Error('职位接口缺少 jobId');
  }

  const status = record.status ?? record.jobStatus ?? 'draft';
  const salaryMode = record.salaryMode ?? (record.salaryNegotiable ? 'negotiable' : 'range');
  const salaryRange = normalizeEnterpriseJobSalaryRange({
    salaryMode,
    salaryRange: record.salaryRange,
    salaryMin: record.salaryMin,
    salaryMax: record.salaryMax,
  });
  const salaryText = salaryMode === 'negotiable'
    ? '面议'
    : record.salaryText ?? formatEnterpriseJobSalaryText(salaryRange?.min, salaryRange?.max);
  return normalizeActions({
    jobId,
    title: record.title ?? '未命名职位',
    province: record.province,
    city: record.city ?? '待填写',
    district: record.district,
    salaryText,
    salaryMode,
    salaryRange,
    salaryNegotiable: salaryMode === 'negotiable',
    salaryMin: salaryRange?.min,
    salaryMax: salaryRange?.max,
    workAddress: record.workAddress ?? record.address ?? '待填写工作地址',
    description: record.description ?? '待补充职位详情。',
    experienceRequirement: record.experienceRequirement,
    educationRequirement: record.educationRequirement,
    accessibilityTags: record.accessibilityTags ?? [],
    applications: record.applications ?? record.applicationCount ?? 0,
    ...fromEnterpriseJobApiStatus(status),
    updatedAt: formatEnterpriseJobTime(record.updatedAt),
    availableActions: ['view'],
    rejectReason: record.rejectReason,
  });
}

function fromEnterpriseJobApiStatus(
  status: EnterpriseJobApiStatus,
): Pick<EnterpriseJobRecord, 'auditStatus' | 'publishStatus'> {
  const statusMap: Record<EnterpriseJobApiStatus, Pick<EnterpriseJobRecord, 'auditStatus' | 'publishStatus'>> = {
    draft: { auditStatus: 'draft', publishStatus: 'not_published' },
    pending_audit: { auditStatus: 'platform_pending', publishStatus: 'not_published' },
    audit_rejected: { auditStatus: 'rejected', publishStatus: 'not_published' },
    approved: { auditStatus: 'approved', publishStatus: 'not_published' },
    published: { auditStatus: 'approved', publishStatus: 'published' },
    offline: { auditStatus: 'approved', publishStatus: 'offline' },
  };
  return statusMap[status];
}

async function requestEnterpriseJobApi<T>(
  path: string,
  init: RequestInit & { sessionContext: EnterpriseJobSessionContext },
): Promise<T> {
  const { sessionContext, ...requestInit } = init;
  const response = await fetch(resolveEnterpriseJobApiUrl(path), {
    ...requestInit,
    headers: {
      'content-type': 'application/json',
      [enterpriseSessionHeaders.companyId]: sessionContext.companyId,
      [enterpriseSessionHeaders.companyName]: toEnterpriseJobSessionHeaderValue(sessionContext.companyName),
      [enterpriseSessionHeaders.companyAuthStatus]: sessionContext.companyAuthStatus,
      [enterpriseSessionHeaders.accountId]: sessionContext.accountId,
      ...requestInit.headers,
    },
  });

  if (!response.ok) {
    throw new Error(await resolveEnterpriseJobApiErrorMessage(response));
  }

  const payload = await response.json() as EnterpriseJobApiResponse<T>;
  if (!payload.success) {
    throw new Error(toReadableEnterpriseJobApiError(payload.error?.message ?? '职位接口返回失败'));
  }
  if (payload.data === undefined) {
    throw new Error('职位接口缺少 data 字段');
  }

  return payload.data;
}

function toEnterpriseJobSessionHeaderValue(value: string): string {
  return encodeURIComponent(value);
}

function normalizeClientApiBaseUrl(value: string | undefined): string {
  if (!value) {
    return '';
  }

  const baseUrl = value.replace(/\/$/, '');
  if (baseUrl.endsWith('/api/v1')) {
    return baseUrl;
  }

  return baseUrl.endsWith('/api') ? `${baseUrl}/v1` : `${baseUrl}/api/v1`;
}

function resolveEnterpriseJobApiUrl(path: string): string {
  const apiPath = path.startsWith('/') ? path : `/${path}`;
  return jobApiBaseUrl ? `${jobApiBaseUrl}${apiPath}` : `/api/v1${apiPath}`;
}

async function resolveEnterpriseJobApiErrorMessage(response: Response): Promise<string> {
  try {
    const payload = await response.json() as { message?: string; error?: { message?: string } };
    return toReadableEnterpriseJobApiError(
      payload.error?.message ?? payload.message ?? `职位接口请求失败：${response.status}`,
    );
  } catch {
    return `职位接口请求失败：${response.status}`;
  }
}

function toReadableEnterpriseJobApiError(message: string): string {
  const normalizedMessage = message.toLowerCase();
  if (
    normalizedMessage.includes('internal server error')
    || normalizedMessage.includes('failed to fetch')
    || message.includes('500')
  ) {
    return '系统错误';
  }

  if (message.includes('salaryMin') || message.includes('salaryMax') || message.includes('salaryText')) {
    return '职位薪资范围格式不正确';
  }

  if (message.includes('pending_audit')) {
    return '职位已提交平台审核，请刷新后查看最新状态';
  }

  return message;
}

export function canDeleteEnterpriseJobRecord(job: Pick<EnterpriseJobRecord, 'auditStatus' | 'publishStatus'>): boolean {
  return job.auditStatus === 'draft' || job.auditStatus === 'rejected' || job.publishStatus === 'offline';
}

function normalizeActions(job: EnterpriseJobRecord): EnterpriseJobRecord {
  const actions: EnterpriseJobAction[] = ['view'];

  if (job.auditStatus !== 'platform_pending' && job.publishStatus !== 'published') {
    actions.push('edit');
  }
  if (job.auditStatus === 'draft' || job.auditStatus === 'rejected') {
    actions.push('submit_for_review');
  }
  if (canDeleteEnterpriseJobRecord(job)) {
    actions.push('delete');
  }
  if (job.auditStatus === 'approved' && job.publishStatus !== 'published') {
    actions.push('publish');
  }
  if (job.publishStatus === 'published') {
    actions.push('unpublish');
  }

  return {
    ...job,
    availableActions: actions,
  };
}

export function formatEnterpriseJobSalaryText(salaryMin: number | undefined, salaryMax: number | undefined): string {
  if (typeof salaryMin !== 'number' || typeof salaryMax !== 'number') {
    return '面议';
  }

  return `${salaryMin} - ${salaryMax} 元/月`;
}

function formatEnterpriseJobTime(value: string | undefined): string {
  if (!value) {
    return formatMockTime();
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  const pad = (part: number) => String(part).padStart(2, '0');
  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
  ].join('-') + ` ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function formatMockTime(): string {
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
