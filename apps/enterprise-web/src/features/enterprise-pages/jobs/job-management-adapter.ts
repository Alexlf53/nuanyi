import type { EnterpriseSession } from '@nuanyi/shared-kernel';

export type EnterpriseJobAuditStatus = 'draft' | 'platform_pending' | 'approved' | 'rejected';
export type EnterpriseJobPublishStatus = 'not_published' | 'published' | 'offline';
export type EnterpriseJobAction =
  | 'view'
  | 'edit'
  | 'save_draft'
  | 'submit_for_review'
  | 'publish'
  | 'unpublish';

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
  salaryText: string;
  workAddress: string;
  description: string;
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
  message?: string;
}

export type EnterpriseJobDraftInput = Partial<
  Pick<EnterpriseJobRecord, 'jobId' | 'title' | 'city' | 'salaryText' | 'workAddress' | 'description'>
>;

export interface EnterpriseJobSessionContext {
  companyId: string;
  accountId: string;
}

const mockJobs: EnterpriseJobRecord[] = [
  {
    jobId: 'job-1',
    title: '客服专员',
    city: '杭州',
    salaryText: '5-7K',
    workAddress: '杭州市西湖区文三路 90 号',
    description: '负责线上客户咨询、订单跟进和售后记录整理，可提供读屏软件友好的工作设备。',
    applications: 24,
    auditStatus: 'approved',
    publishStatus: 'published',
    updatedAt: '2026-06-30 09:18:00',
    availableActions: ['view', 'edit', 'unpublish'],
  },
  {
    jobId: 'job-2',
    title: '仓储文员',
    city: '苏州',
    salaryText: '4-6K',
    workAddress: '苏州市工业园区星湖街 328 号',
    description: '负责入库单据核对、库存台账维护和基础数据录入，岗位支持弹性通勤。',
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
    city: '上海',
    salaryText: '6-8K',
    workAddress: '上海市徐汇区漕溪北路 88 号',
    description: '负责业务资料录入、表格校对和异常数据标记。',
    applications: 18,
    auditStatus: 'platform_pending',
    publishStatus: 'not_published',
    updatedAt: '2026-06-29 18:20:00',
    availableActions: ['view'],
  },
  {
    jobId: 'job-4',
    title: '行政助理',
    city: '南京',
    salaryText: '5-8K',
    workAddress: '南京市建邺区江东中路 258 号',
    description: '协助会议安排、访客登记和办公用品管理。',
    applications: 7,
    auditStatus: 'draft',
    publishStatus: 'not_published',
    updatedAt: '2026-06-29 15:08:00',
    availableActions: ['view', 'edit', 'submit_for_review'],
  },
  {
    jobId: 'job-5',
    title: '门店接待',
    city: '宁波',
    salaryText: '4-5K',
    workAddress: '宁波市鄞州区中山东路 188 号',
    description: '负责门店接待、预约登记和客户资料归档。',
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
    accountId: session.account.id,
  };
}

export async function listEnterpriseJobs(
  query: EnterpriseJobListQuery,
  sessionContext: EnterpriseJobSessionContext,
): Promise<EnterpriseJobListResult> {
  ensureEnterpriseJobSessionContext(sessionContext);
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
    message: '当前为企业端职位 mock 页面验收数据；真实接口接入后由 adapter 切换到 API。',
  };
}

export async function getEnterpriseJob(
  jobId: string,
  sessionContext: EnterpriseJobSessionContext,
): Promise<EnterpriseJobRecord> {
  ensureEnterpriseJobSessionContext(sessionContext);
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
  await waitForMockLatency();
  const now = formatMockTime();

  if (input.jobId) {
    const jobIndex = mockJobs.findIndex((item) => item.jobId === input.jobId);
    if (jobIndex < 0) {
      throw new Error('职位不存在或已被删除');
    }
    const current = mockJobs[jobIndex];
    const nextJob = normalizeActions({
      ...current,
      ...input,
      // 已上架职位编辑保存草稿不改当前公开状态；提交审核时再按 P0 规则从小程序下架。
      auditStatus: current.auditStatus === 'approved' ? current.auditStatus : 'draft',
      updatedAt: now,
    });
    mockJobs[jobIndex] = nextJob;
    return { ...nextJob };
  }

  const nextJob = normalizeActions({
    jobId: `job-${Date.now()}`,
    title: input.title?.trim() || '未命名职位',
    city: input.city?.trim() || '待填写',
    salaryText: input.salaryText?.trim() || '面议',
    workAddress: input.workAddress?.trim() || '待填写工作地址',
    description: input.description?.trim() || '待补充职位详情。',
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

function ensureEnterpriseJobSessionContext(sessionContext: EnterpriseJobSessionContext) {
  if (!sessionContext.companyId || !sessionContext.accountId) {
    throw new Error('企业登录态失效，请重新登录后再操作职位');
  }
}

function normalizeActions(job: EnterpriseJobRecord): EnterpriseJobRecord {
  const actions: EnterpriseJobAction[] = ['view'];

  if (job.auditStatus !== 'platform_pending') {
    actions.push('edit');
  }
  if (job.auditStatus === 'draft' || job.auditStatus === 'rejected') {
    actions.push('submit_for_review');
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
