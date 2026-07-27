'use client';

import {
  requestAdminJson,
} from '../shared/admin-api-client';
import type {
  JobPostingAuditLogDetailDto,
  JobPostingAuditTaskDetailDto,
  JobPostingAuditTaskDto,
} from './job-audit-api';

export type PageResponseDto<TItem> = {
  items: TItem[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
};

export type JobPostingAuditStatusCountsDto = {
  total: number;
  pending_audit: number;
  approved: number;
  audit_rejected: number;
};

export type JobPostingAuditListResponseDto = PageResponseDto<JobPostingAuditTaskDto> & {
  statusCounts: JobPostingAuditStatusCountsDto;
};

export const jobAuditApiEndpoints = {
  list: 'GET /api/v1/admin/job-posting-audit-tasks',
  detail: 'GET /api/v1/admin/job-posting-audit-tasks/:auditTaskId',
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

export function getSafeJobAuditErrorMessage(error: unknown, fallbackMessage: string) {
  if (!(error instanceof JobAuditApiError)) {
    return fallbackMessage;
  }

  if (error.status === 401) {
    return '登录状态已失效，请重新登录';
  }
  if (error.status === 403) {
    return '暂无权限查看审核任务，请联系管理员';
  }

  return error.message || fallbackMessage;
}

export function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  return requestAdminJson<T>(path, {
    init,
    requireAdminBearer: true,
    createError: (message, status) => new JobAuditApiError(message, status),
  });
}

export function buildReviewRequestInit(result: 'approved' | 'rejected', rejectReason?: string): RequestInit {
  // 审核人由 requestAdminJson 注入的 Bearer 令牌在 API requestContext 中解析，页面不把 reviewerId 写进 body。
  return {
    method: 'POST',
    body: JSON.stringify({ result, ...(rejectReason ? { rejectReason } : {}) }),
  };
}

export const jobAuditClient = {
  list(path: string) {
    return requestJson<JobPostingAuditListResponseDto>(path);
  },
  detail(auditTaskId: string) {
    return requestJson<JobPostingAuditTaskDetailDto>(
      `/api/v1/admin/job-posting-audit-tasks/${encodeURIComponent(auditTaskId)}`,
    );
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
