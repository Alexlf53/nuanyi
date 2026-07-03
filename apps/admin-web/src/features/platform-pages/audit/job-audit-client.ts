'use client';

import {
  ADMIN_SESSION_ACCOUNT_HEADER,
  getAdminSessionAccountId,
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

export class JobAuditApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'JobAuditApiError';
  }
}

export function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  return requestAdminJson<T>(path, {
    init,
    createError: (message, status) => new JobAuditApiError(message, status),
  });
}

export function buildReviewRequestInit(result: 'approved' | 'rejected', rejectReason?: string): RequestInit {
  // 审核人只通过统一 header/session 边界进入，页面不把 reviewerId 写进 body。
  return {
    method: 'POST',
    headers: {
      [ADMIN_SESSION_ACCOUNT_HEADER]: getAdminSessionAccountId(),
    },
    body: JSON.stringify({ result, ...(rejectReason ? { rejectReason } : {}) }),
  };
}

export const jobAuditClient = {
  list(path: string) {
    return requestJson<PageResponseDto<JobPostingAuditTaskDto>>(path);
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
