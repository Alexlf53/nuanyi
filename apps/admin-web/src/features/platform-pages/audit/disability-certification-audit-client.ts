'use client';

import type {
  DisabilityCertificationAuditActionResultDto,
  DisabilityCertificationAuditDetailDto,
  DisabilityCertificationAuditListResponseDto,
  DisabilityCertificationAuditLogsDto,
  DisabilityCertificationAuditReviewAction,
  DisabilityCertificationAuditStatusHistoryDto,
} from './disability-certification-audit-types';
import {
  ADMIN_SESSION_ACCOUNT_HEADER,
  getAdminSessionAccountId,
  requestAdminJson,
} from '../shared/admin-api-client';
import { toSharedReviewResult } from './disability-certification-audit-mapper';

export const disabilityCertificationAuditApiEndpoints = {
  list: 'GET /api/v1/admin/disability-certification-audit-tasks',
  detail: 'GET /api/v1/admin/disability-certification-audit-tasks/:auditTaskId',
  review: 'POST /api/v1/admin/disability-certification-audit-tasks/:auditTaskId/reviews',
  logs: 'GET /api/v1/admin/disability-certification-audit-tasks/:auditTaskId/logs',
  statusHistory: 'GET /api/v1/admin/disability-certification-audit-tasks/:auditTaskId/status-history',
} as const;

export class DisabilityCertificationAuditApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'DisabilityCertificationAuditApiError';
  }
}

export async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  return requestAdminJson<T>(path, {
    init,
    includeAdminSessionHeader: true,
    createError: (message, status) => new DisabilityCertificationAuditApiError(message, status),
  });
}

export function buildReviewRequestInit(
  action: DisabilityCertificationAuditReviewAction,
  rejectReason?: string,
): RequestInit {
  return {
    method: 'POST',
    headers: {
      [ADMIN_SESSION_ACCOUNT_HEADER]: getAdminSessionAccountId(),
    },
    body: JSON.stringify({
      result: toSharedReviewResult(action),
      ...(rejectReason ? { rejectReason } : {}),
    }),
  };
}

export const disabilityCertificationAuditClient = {
  list(path: string) {
    return requestJson<DisabilityCertificationAuditListResponseDto>(path);
  },
  detail(certificationId: string) {
    return requestJson<DisabilityCertificationAuditDetailDto>(
      `/api/v1/admin/disability-certification-audit-tasks/${encodeURIComponent(certificationId)}`,
    );
  },
  review(certificationId: string, action: DisabilityCertificationAuditReviewAction, rejectReason?: string) {
    return requestJson<DisabilityCertificationAuditActionResultDto>(
      `/api/v1/admin/disability-certification-audit-tasks/${encodeURIComponent(certificationId)}/reviews`,
      buildReviewRequestInit(action, rejectReason),
    );
  },
  logs(certificationId: string, page: number, pageSize: number) {
    return requestJson<DisabilityCertificationAuditLogsDto>(
      `/api/v1/admin/disability-certification-audit-tasks/${encodeURIComponent(certificationId)}/logs?page=${page}&pageSize=${pageSize}`,
    );
  },
  statusHistory(certificationId: string) {
    return requestJson<DisabilityCertificationAuditStatusHistoryDto[]>(
      `/api/v1/admin/disability-certification-audit-tasks/${encodeURIComponent(certificationId)}/status-history`,
    );
  },
};
