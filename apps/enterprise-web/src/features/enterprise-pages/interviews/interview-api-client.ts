import type {
  EnterpriseInterviewDetailDto,
  EnterpriseInterviewListItemDto,
  PageResponseDto,
} from '@nuanyi/shared-kernel';

import type {
  EnterpriseInterviewSessionContext,
  InterviewDetail,
  InterviewListQuery,
  InterviewListResult,
  InterviewRecord,
} from './interview-contract';
import {
  fromEnterpriseInterviewDetailDto,
  fromEnterpriseInterviewListItemDto,
} from './interview-mapper';

interface InterviewApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code?: string;
    message?: string;
    details?: unknown;
  };
}

const interviewApiBaseUrl = normalizeClientApiBaseUrl(
  process.env.NEXT_PUBLIC_API_BASE_URL ?? process.env.NEXT_PUBLIC_NUANYI_API_BASE_URL,
);

const enterpriseSessionHeaders = {
  companyId: 'x-enterprise-session-company-id',
  accountId: 'x-enterprise-session-account-id',
} as const;

export function getInterviewReadSource(): 'api' | 'mock' {
  return process.env.NEXT_PUBLIC_ENTERPRISE_INTERVIEW_API_SOURCE === 'mock' ? 'mock' : 'api';
}

export function ensureEnterpriseInterviewSessionContext(
  sessionContext: EnterpriseInterviewSessionContext | undefined,
): asserts sessionContext is EnterpriseInterviewSessionContext {
  if (!sessionContext?.companyId || !sessionContext.accountId) {
    throw new Error('企业登录态失效，请重新登录后再查看面试');
  }
}

export async function listInterviewRecordsFromApi(
  query: InterviewListQuery,
  sessionContext: EnterpriseInterviewSessionContext,
): Promise<InterviewListResult> {
  const queryParams = buildEnterpriseInterviewApiListQuery(query);
  const data = await requestEnterpriseInterviewApi<PageResponseDto<EnterpriseInterviewListItemDto>>(
    `/enterprise/interviews?${queryParams.toString()}`,
    {
      method: 'GET',
      cache: 'no-store',
      sessionContext,
    },
  );

  return {
    items: data.items.map(fromEnterpriseInterviewListItemDto),
    total: data.pagination.totalItems,
    page: data.pagination.page,
    pageSize: data.pagination.pageSize,
  };
}

export async function getInterviewDetailFromApi(
  interviewId: string,
  sessionContext: EnterpriseInterviewSessionContext,
): Promise<InterviewDetail> {
  const detail = await requestEnterpriseInterviewApi<EnterpriseInterviewDetailDto>(
    `/enterprise/interviews/${interviewId}`,
    {
      method: 'GET',
      cache: 'no-store',
      sessionContext,
    },
  );

  return fromEnterpriseInterviewDetailDto(detail);
}

export function buildEnterpriseInterviewApiListQuery(query: InterviewListQuery): URLSearchParams {
  const queryParams = new URLSearchParams({
    page: String(query.page ?? 1),
    pageSize: String(query.pageSize ?? 5),
    _: String(Date.now()),
  });

  appendTrimmedQueryParam(queryParams, 'keyword', query.keyword);
  appendSelectQueryParam(queryParams, 'status', query.status);
  appendSelectQueryParam(queryParams, 'method', query.method);

  return queryParams;
}

export async function requestEnterpriseInterviewApi<T>(
  path: string,
  init: RequestInit & { sessionContext: EnterpriseInterviewSessionContext },
): Promise<T> {
  const { sessionContext, ...requestInit } = init;
  const response = await fetch(resolveEnterpriseInterviewApiUrl(path), {
    ...requestInit,
    headers: {
      'content-type': 'application/json',
      [enterpriseSessionHeaders.companyId]: sessionContext.companyId,
      [enterpriseSessionHeaders.accountId]: sessionContext.accountId,
      ...requestInit.headers,
    },
  });

  if (!response.ok) {
    throw new Error(await resolveEnterpriseInterviewApiErrorMessage(response));
  }

  const payload = await response.json() as InterviewApiResponse<T>;
  if (!payload.success) {
    throw new Error(toReadableEnterpriseInterviewApiError(payload.error?.message ?? '面试接口返回失败'));
  }
  if (payload.data === undefined) {
    throw new Error('面试接口缺少 data 字段');
  }

  return payload.data;
}

export function toReadableEnterpriseInterviewApiError(message: string): string {
  const normalizedMessage = message.toLowerCase();
  if (
    normalizedMessage.includes('internal server error')
    || normalizedMessage.includes('failed to fetch')
    || message.includes('500')
  ) {
    return '系统错误';
  }

  if (message.includes('scope') || message.includes('登录态')) {
    return '请重新登录';
  }

  if (message.includes('not found') || message.includes('404')) {
    return '面试不存在';
  }

  return '加载失败';
}

function appendTrimmedQueryParam(queryParams: URLSearchParams, key: string, value: string | undefined): boolean {
  const normalizedValue = value?.trim();
  if (!normalizedValue) {
    return false;
  }

  queryParams.set(key, normalizedValue);
  return true;
}

function appendSelectQueryParam(
  queryParams: URLSearchParams,
  key: string,
  value: string | 'all' | undefined,
): boolean {
  if (!value || value === 'all') {
    return false;
  }

  queryParams.set(key, value);
  return true;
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

function resolveEnterpriseInterviewApiUrl(path: string): string {
  const apiPath = path.startsWith('/') ? path : `/${path}`;
  return interviewApiBaseUrl ? `${interviewApiBaseUrl}${apiPath}` : `/api/v1${apiPath}`;
}

async function resolveEnterpriseInterviewApiErrorMessage(response: Response): Promise<string> {
  try {
    const payload = await response.json() as { message?: string; error?: { message?: string } };
    return toReadableEnterpriseInterviewApiError(
      payload.error?.message ?? payload.message ?? `面试接口请求失败：${response.status}`,
    );
  } catch {
    return `面试接口请求失败：${response.status}`;
  }
}
