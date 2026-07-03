'use client';

import type {
  DisabilityCertificationAuditActionResultDto,
  DisabilityCertificationAuditDetailDto,
  DisabilityCertificationAuditListResponseDto,
  DisabilityCertificationAuditLogsDto,
  DisabilityCertificationAuditReviewAction,
  DisabilityCertificationAuditStatusHistoryDto,
} from './disability-certification-audit-types';
import { toSharedReviewResult } from './disability-certification-audit-mapper';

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

export const ADMIN_SESSION_ACCOUNT_HEADER = 'x-admin-session-account-id';
const DEMO_ADMIN_SESSION_ACCOUNT_ID = 'platform-auditor-demo';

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

export async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(buildApiUrl(path), {
    ...init,
    headers: {
      ...(init?.body ? { 'content-type': 'application/json' } : {}),
      ...init?.headers,
    },
  });

  if (!response.ok) {
    throw new DisabilityCertificationAuditApiError(await readErrorMessage(response), response.status);
  }

  const body = (await response.json()) as unknown;

  if (!isApiResponseEnvelope<T>(body)) {
    throw new DisabilityCertificationAuditApiError('接口响应格式错误：缺少 success/data 包裹', 502);
  }

  return body.data;
}

export function buildReviewRequestInit(action: DisabilityCertificationAuditReviewAction): RequestInit {
  return {
    method: 'POST',
    headers: {
      [ADMIN_SESSION_ACCOUNT_HEADER]: getAdminSessionAccountId(),
    },
    body: JSON.stringify({ result: toSharedReviewResult(action) }),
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
  review(certificationId: string, action: DisabilityCertificationAuditReviewAction) {
    return requestJson<DisabilityCertificationAuditActionResultDto>(
      `/api/v1/admin/disability-certification-audit-tasks/${encodeURIComponent(certificationId)}/reviews`,
      buildReviewRequestInit(action),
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
