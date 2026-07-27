'use client';

import { AuditStatus, AuditType, auditStatusMeta } from '@nuanyi/shared-kernel';
import { canUseAuditReviewPermission, type AdminPermissionSession } from '../shared/admin-permission-facade';
import type { AdminStatusBadgeMeta } from '../shared/admin-status-badge';
import {
  JobAuditApiError,
  getSafeJobAuditErrorMessage,
  jobAuditClient,
} from './job-audit-client';
import type { JobPostingAuditStatusCountsDto } from './job-audit-client';

export {
  JobAuditApiError,
  getSafeJobAuditErrorMessage,
  jobAuditApiEndpoints,
  requestJson,
} from './job-audit-client';

export type JobAuditStatus =
  | AuditStatus.PlatformPending
  | AuditStatus.Approved
  | AuditStatus.Rejected
  | 'not_audit_task';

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
  salaryNegotiable: '是' | '否';
  workProvince: string;
  workCity: string;
  workDistrict: string;
  accessibilityTags: string[];
  jobContent: string;
  workAddress: string;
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

export type JobAuditListResult = {
  rows: JobAuditRow[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages?: number;
  };
  statusCounts: Record<JobAuditTabKey, number>;
};

export type JobAuditTabKey = 'pending' | 'all' | 'approved' | 'rejected';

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
  salaryMin?: number | string;
  salaryMax?: number | string;
  salary_min?: number | string;
  salary_max?: number | string;
  salaryMode?: string;
  salary_mode?: string;
  salaryNegotiable?: boolean;
  salary_negotiable?: boolean;
  isSalaryNegotiable?: boolean;
  is_salary_negotiable?: boolean;
  experienceRequirement?: string;
  experience_requirement?: string;
  educationRequirement?: string;
  education_requirement?: string;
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
    salaryMin?: number | string;
    salaryMax?: number | string;
    salary_min?: number | string;
    salary_max?: number | string;
    salaryMode?: string;
    salary_mode?: string;
    salaryNegotiable?: boolean;
    salary_negotiable?: boolean;
    isSalaryNegotiable?: boolean;
    is_salary_negotiable?: boolean;
    experienceRequirement?: string;
    experience_requirement?: string;
    educationRequirement?: string;
    education_requirement?: string;
    accessibilityTags?: string[];
    accessibility_tags?: string[];
    workProvince?: string;
    workCity?: string;
    workDistrict?: string;
    work_province?: string;
    work_city?: string;
    work_district?: string;
  };
  rejectReason?: string;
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
  const value = String(task.auditStatus ?? task.status);

  if (value === AuditStatus.PlatformPending) {
    return AuditStatus.PlatformPending;
  }

  if (value === AuditStatus.Approved) {
    return AuditStatus.Approved;
  }

  if (value === AuditStatus.Rejected) {
    return AuditStatus.Rejected;
  }

  if (value === 'pending_audit' || value === AuditStatus.RiskReview) {
    return AuditStatus.PlatformPending;
  }

  if (value === 'audit_rejected') {
    return AuditStatus.Rejected;
  }

  if (value === 'published') {
    return AuditStatus.Approved;
  }

  return 'not_audit_task';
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

function safelyDecodeDisplayText(value?: string) {
  if (!value) {
    return '-';
  }

  try {
    return /%[0-9a-f]{2}/i.test(value) ? decodeURIComponent(value) : value;
  } catch {
    return value;
  }
}

function isSalaryNegotiable(task: JobPostingAuditTaskDetailDto) {
  const job = task.job;
  const salaryMode = task.salaryMode ?? task.salary_mode ?? job?.salaryMode ?? job?.salary_mode;
  const negotiableValue =
    task.salaryNegotiable ??
    task.salary_negotiable ??
    task.isSalaryNegotiable ??
    task.is_salary_negotiable ??
    job?.salaryNegotiable ??
    job?.salary_negotiable ??
    job?.isSalaryNegotiable ??
    job?.is_salary_negotiable;

  return salaryMode === 'negotiable' || salaryMode === '面议' || negotiableValue === true;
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
    companyName: safelyDecodeDisplayText(task.companyName),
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

  return {
    ...row,
    experienceRequirement: task.experienceRequirement ?? task.experience_requirement ?? job?.experienceRequirement ?? job?.experience_requirement ?? '-',
    educationRequirement: task.educationRequirement ?? task.education_requirement ?? job?.educationRequirement ?? job?.education_requirement ?? '-',
    salaryMin: formatOptionalValue(task.salaryMin ?? task.salary_min ?? job?.salaryMin ?? job?.salary_min),
    salaryMax: formatOptionalValue(task.salaryMax ?? task.salary_max ?? job?.salaryMax ?? job?.salary_max),
    salaryNegotiable: isSalaryNegotiable(task) ? '是' : '否',
    workProvince: task.workProvince ?? task.work_province ?? job?.workProvince ?? job?.work_province ?? '-',
    workCity: task.workCity ?? task.work_city ?? job?.workCity ?? job?.work_city ?? '-',
    workDistrict: task.workDistrict ?? task.work_district ?? job?.workDistrict ?? job?.work_district ?? '-',
    accessibilityTags: getStringList(task.accessibilityTags ?? task.accessibility_tags, job?.accessibilityTags ?? job?.accessibility_tags),
    jobContent: task.description ?? task.jobDescription ?? task.job_description ?? job?.content ?? job?.description ?? job?.jobDescription ?? job?.job_description ?? '详情接口暂未返回职位内容',
    workAddress: task.address ?? task.workAddress ?? task.work_address ?? job?.workAddress ?? job?.address ?? job?.work_address ?? '详情接口暂未返回职位工作地址',
    rejectReason: task.rejectReason,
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
      companyName: safelyDecodeDisplayText(detail.profile?.companyName),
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
  [AuditStatus.Approved]: auditStatusMeta[AuditStatus.Approved].label,
  [AuditStatus.Rejected]: auditStatusMeta[AuditStatus.Rejected].label,
  not_audit_task: '非审核任务',
};

export const jobAuditStatusMetaMap: Record<JobAuditStatus, AdminStatusBadgeMeta> = {
  [AuditStatus.PlatformPending]: auditStatusMeta[AuditStatus.PlatformPending],
  [AuditStatus.Approved]: auditStatusMeta[AuditStatus.Approved],
  [AuditStatus.Rejected]: auditStatusMeta[AuditStatus.Rejected],
  not_audit_task: {
    label: '非审核任务',
    tone: 'muted',
    description: '该职位当前不是平台审核任务。',
  },
};

export const jobListingStatusLabelMap: Record<JobListingStatus, string> = {
  draft: '未上架',
  pending: '待上架',
  online: '已上架',
  offline: '已下架',
};

function getApiStatusParam(tab?: JobAuditTabKey) {
  if (!tab || tab === 'all') {
    return null;
  }

  const apiStatusMap: Record<Exclude<JobAuditTabKey, 'all'>, string> = {
    pending: 'pending_audit',
    approved: 'approved',
    rejected: 'audit_rejected',
  };

  return apiStatusMap[tab];
}

export function mapJobAuditStatusCountsForTabs(
  statusCounts: JobPostingAuditStatusCountsDto,
): Record<JobAuditTabKey, number> {
  return {
    all: statusCounts.total,
    pending: statusCounts.pending_audit,
    approved: statusCounts.approved,
    rejected: statusCounts.audit_rejected,
  };
}

export function canApproveJob(status: JobAuditStatus, session?: AdminPermissionSession | null) {
  return canUseAuditReviewPermission(session) && status === AuditStatus.PlatformPending;
}

export function canRejectJob(status: JobAuditStatus, session?: AdminPermissionSession | null) {
  return canUseAuditReviewPermission(session) && status === AuditStatus.PlatformPending;
}

export const jobAuditApi = {
  async list(query: { tab?: JobAuditTabKey; keyword?: string; page?: number; pageSize?: number } = {}): Promise<JobAuditListResult> {
    const params = new URLSearchParams();
    const statusParam = getApiStatusParam(query.tab);
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 20;

    if (statusParam) {
      params.set('status', statusParam);
    }
    if (query.keyword?.trim()) {
      params.set('keyword', query.keyword.trim());
    }

    params.set('page', String(page));
    params.set('pageSize', String(pageSize));

    const queryString = params.toString();
    const response = await jobAuditClient.list(
      `/api/v1/admin/job-posting-audit-tasks${queryString ? `?${queryString}` : ''}`,
    );

    return {
      rows: response.items.map(mapJobPostingAuditTaskForDisplay),
      pagination: {
        page: response.pagination.page,
        pageSize: response.pagination.pageSize,
        total: response.pagination.totalItems,
        totalPages: response.pagination.totalPages,
      },
      statusCounts: mapJobAuditStatusCountsForTabs(response.statusCounts),
    };
  },

  async detail(auditTaskId: string) {
    const task = await jobAuditClient.detail(auditTaskId);

    return mapJobPostingAuditDetailForDisplay(task);
  },

  async approve(auditTaskId: string) {
    const task = await jobAuditClient.review(auditTaskId, 'approved');

    return mapJobPostingAuditTaskForDisplay(task);
  },

  async reject(auditTaskId: string, rejectReason: string) {
    const task = await jobAuditClient.review(auditTaskId, 'rejected', rejectReason);

    return mapJobPostingAuditTaskForDisplay(task);
  },

  async logDetail(auditTaskId: string, query: { page?: number; pageSize?: number } = {}) {
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 10;
    const detail = await jobAuditClient.logs(auditTaskId, page, pageSize);

    return mapJobPostingAuditLogForDisplay(auditTaskId, detail, { page, pageSize });
  },
};
