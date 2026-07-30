'use client';

import type {
  AdminDisabilityCertificationAuditBatchApproveResponseDto,
  DisabilityCertificationAuditActionResultDto,
  DisabilityCertificationAuditDetailDto,
  DisabilityCertificationAuditListResponseDto,
  DisabilityCertificationAuditLogsDto,
  DisabilityCertificationAuditReviewAction,
  DisabilityCertificationAuditStatusHistoryDto,
} from './disability-certification-audit-types';
import { requestAdminJson } from '../shared/admin-api-client';
import { toSharedReviewResult } from './disability-certification-audit-mapper';

export const disabilityCertificationAuditApiEndpoints = {
  list: 'GET /api/v1/admin/disability-certification-audit-tasks',
  detail: 'GET /api/v1/admin/disability-certification-audit-tasks/:auditTaskId',
  batchApprove: 'POST /api/v1/admin/disability-certification-audit-tasks/batch-approve',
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
    requireAdminBearer: true,
    createError: (message, status) => new DisabilityCertificationAuditApiError(message, status),
  });
}

export function buildReviewRequestInit(
  action: DisabilityCertificationAuditReviewAction,
  rejectReason?: string,
): RequestInit {
  return {
    method: 'POST',
    body: JSON.stringify({
      result: toSharedReviewResult(action),
      ...(rejectReason ? { rejectReason } : {}),
    }),
  };
}

export function buildDisabilityCertificationAuditBatchApproveRequest(taskIds: string[]) {
  return {
    path: '/api/v1/admin/disability-certification-audit-tasks/batch-approve',
    init: {
      method: 'POST',
      body: JSON.stringify({ taskIds }),
    } satisfies RequestInit,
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
  batchApprove(taskIds: string[]) {
    const request = buildDisabilityCertificationAuditBatchApproveRequest(taskIds);
    return requestJson<AdminDisabilityCertificationAuditBatchApproveResponseDto>(request.path, request.init);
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
