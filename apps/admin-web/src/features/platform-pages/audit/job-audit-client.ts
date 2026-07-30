'use client';

import {
  requestAdminJson,
} from '../shared/admin-api-client';
import type {
  AdminJobPostingAuditBatchApproveResponseDto,
  JobPostingAuditTaskListDto,
  JobPostingDto,
} from '@nuanyi/shared-kernel';

export type JobPostingAuditTaskDto = JobPostingAuditTaskListDto['items'][number] & {
  jobTitle?: string;
  auditStatus?: string;
  listingStatus?: string;
  riskResult?: string;
};

export type JobPostingAuditTaskDetailDto = JobPostingAuditTaskDto & {
  province?: JobPostingDto['province'];
  city?: JobPostingDto['city'];
  district?: JobPostingDto['district'];
  description?: string;
  jobDescription?: string;
  job_description?: string;
  address?: string;
  workAddress?: string;
  work_address?: string;
  salaryMin?: number | string;
  salaryMax?: number | string;
  salaryRange?: JobPostingDto['salaryRange'];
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

export const jobAuditApiEndpoints = {
  list: 'GET /api/v1/admin/job-posting-audit-tasks',
  detail: 'GET /api/v1/admin/job-posting-audit-tasks/:auditTaskId',
  batchApprove: 'POST /api/v1/admin/job-posting-audit-tasks/batch-approve',
  review: 'POST /api/v1/admin/job-posting-audit-tasks/:auditTaskId/reviews',
  logs: 'GET /api/v1/admin/job-posting-audit-tasks/:auditTaskId/logs',
} as const;

export class JobAuditApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'JobAuditApiError';
  }
}

export function getSafeJobAuditErrorMessage(error: unknown, defaultMessage: string) {
  if (!(error instanceof JobAuditApiError)) {
    return defaultMessage;
  }

  if (error.status === 401) {
    return '登录状态已失效，请重新登录';
  }
  if (error.status === 403) {
    return '暂无权限查看审核任务，请联系管理员';
  }

  return error.message || defaultMessage;
}

export function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  return requestAdminJson<T>(path, {
    init,
    requireAdminBearer: true,
    createError: (message, status) => new JobAuditApiError(message, status),
  });
}

export function buildReviewRequestInit(result: 'approved' | 'rejected', rejectReason?: string): RequestInit {
  // 审核人由 requestAdminJson 注入的 Bearer 令牌在 API requestContext 中解析，页面不写身份字段。
  return {
    method: 'POST',
    body: JSON.stringify({ result, ...(rejectReason ? { rejectReason } : {}) }),
  };
}

export function buildJobAuditBatchApproveRequest(taskIds: string[]) {
  return {
    path: '/api/v1/admin/job-posting-audit-tasks/batch-approve',
    init: {
      method: 'POST',
      body: JSON.stringify({ taskIds }),
    } satisfies RequestInit,
  };
}

export const jobAuditClient = {
  list(path: string) {
    return requestJson<JobPostingAuditTaskListDto>(path);
  },
  detail(auditTaskId: string) {
    return requestJson<JobPostingAuditTaskDetailDto>(
      `/api/v1/admin/job-posting-audit-tasks/${encodeURIComponent(auditTaskId)}`,
    );
  },
  batchApprove(taskIds: string[]) {
    const request = buildJobAuditBatchApproveRequest(taskIds);
    return requestJson<AdminJobPostingAuditBatchApproveResponseDto>(request.path, request.init);
  },
  review(auditTaskId: string, result: 'approved' | 'rejected', rejectReason?: string) {
    return requestJson<JobPostingAuditTaskDto>(
      `/api/v1/admin/job-posting-audit-tasks/${encodeURIComponent(auditTaskId)}/reviews`,
      buildReviewRequestInit(result, rejectReason),
    );
  },
  logs(auditTaskId: string, page: number, pageSize: number) {
    return requestJson<JobPostingAuditLogDetailDto>(
      `/api/v1/admin/job-posting-audit-tasks/${encodeURIComponent(auditTaskId)}/logs?page=${page}&pageSize=${pageSize}`,
    );
  },
};
