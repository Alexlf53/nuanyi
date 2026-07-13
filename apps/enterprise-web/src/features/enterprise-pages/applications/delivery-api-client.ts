import type { EnterpriseDeliverySessionContext, DeliveryListQuery, DeliveryListResult, DeliveryRecord } from './delivery-contract';
import type { DeliveryApiDetailDto, DeliveryApiListItemDto } from './delivery-mapper';
import { fromEnterpriseApplicationDetailDto, fromEnterpriseApplicationListItemDto } from './delivery-mapper';

export type DeliveryApiSource = 'mock' | 'api';

interface DeliveryApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code?: string;
    message?: string;
    details?: unknown;
  };
}

interface DeliveryApiListData {
  items?: DeliveryApiListItemDto[];
  pagination?: {
    totalItems?: number;
    page?: number;
    pageSize?: number;
  };
  total?: number;
}

const deliveryApiBaseUrl = normalizeClientApiBaseUrl(
  process.env.NEXT_PUBLIC_API_BASE_URL ?? process.env.NEXT_PUBLIC_NUANYI_API_BASE_URL,
);

const enterpriseSessionHeaders = {
  companyId: 'x-enterprise-session-company-id',
  accountId: 'x-enterprise-session-account-id',
} as const;

export function getDeliveryApiSource(): DeliveryApiSource {
  return process.env.NEXT_PUBLIC_ENTERPRISE_APPLICATION_API_SOURCE === 'api' ? 'api' : 'mock';
}

export function ensureEnterpriseDeliverySessionContext(
  sessionContext: EnterpriseDeliverySessionContext | undefined,
): asserts sessionContext is EnterpriseDeliverySessionContext {
  if (!sessionContext?.companyId || !sessionContext.accountId) {
    throw new Error('企业登录态失效，请重新登录后再查看简历');
  }
}

export async function listEnterpriseDeliveriesFromApi(
  query: DeliveryListQuery,
  sessionContext: EnterpriseDeliverySessionContext,
): Promise<DeliveryListResult> {
  const queryParams = buildEnterpriseDeliveryApiListQuery(query);

  const data = await requestEnterpriseDeliveryApi<DeliveryApiListData | DeliveryApiListItemDto[]>(
    `/enterprise/applications?${queryParams.toString()}`,
    {
      method: 'GET',
      cache: 'no-store',
      sessionContext,
    },
  );

  const items = Array.isArray(data) ? data : data.items ?? [];
  return {
    items: items.map(fromEnterpriseApplicationListItemDto),
    total: Array.isArray(data) ? data.length : data.pagination?.totalItems ?? data.total ?? items.length,
    page: Array.isArray(data) ? query.page ?? 1 : data.pagination?.page ?? query.page ?? 1,
    pageSize: Array.isArray(data) ? query.pageSize ?? 50 : data.pagination?.pageSize ?? query.pageSize ?? 50,
  };
}

export async function getEnterpriseDeliveryFromApi(
  deliveryId: string,
  sessionContext: EnterpriseDeliverySessionContext,
): Promise<DeliveryRecord> {
  const detail = await requestEnterpriseDeliveryApi<DeliveryApiDetailDto>(`/enterprise/applications/${deliveryId}`, {
    method: 'GET',
    cache: 'no-store',
    sessionContext,
  });
  return fromEnterpriseApplicationDetailDto(detail);
}

export function buildEnterpriseDeliveryApiListQuery(query: DeliveryListQuery): URLSearchParams {
  const queryParams = new URLSearchParams({
    page: String(query.page ?? 1),
    pageSize: String(query.pageSize ?? 50),
    _: String(Date.now()),
  });

  appendTrimmedQueryParam(queryParams, 'keyword', query.keyword);
  appendTrimmedQueryParam(queryParams, 'candidateName', query.candidateName);
  appendTrimmedQueryParam(queryParams, 'jobTitle', query.jobTitle);
  appendSelectQueryParam(queryParams, 'status', query.status);

  // Keep compatibility with both legacy and resume-specific query fields while preferring resume semantics.
  if (appendSelectQueryParam(queryParams, 'resumeExperience', query.resumeExperience)) {
    appendSelectQueryParam(queryParams, 'experience', query.resumeExperience);
  }
  if (appendSelectQueryParam(queryParams, 'resumeEducation', query.resumeEducation)) {
    appendSelectQueryParam(queryParams, 'education', query.resumeEducation);
  }

  return queryParams;
}

export async function requestEnterpriseDeliveryApi<T>(
  path: string,
  init: RequestInit & { sessionContext: EnterpriseDeliverySessionContext },
): Promise<T> {
  const { sessionContext, ...requestInit } = init;
  const response = await fetch(resolveEnterpriseDeliveryApiUrl(path), {
    ...requestInit,
    headers: {
      'content-type': 'application/json',
      [enterpriseSessionHeaders.companyId]: sessionContext.companyId,
      [enterpriseSessionHeaders.accountId]: sessionContext.accountId,
      ...requestInit.headers,
    },
  });

  if (!response.ok) {
    throw new Error(await resolveEnterpriseDeliveryApiErrorMessage(response));
  }

  const payload = await response.json() as DeliveryApiResponse<T>;
  if (!payload.success) {
    throw new Error(toReadableEnterpriseDeliveryApiError(payload.error?.message ?? '投递接口返回失败'));
  }
  if (payload.data === undefined) {
    throw new Error('投递接口缺少 data 字段');
  }

  return payload.data;
}

export function toReadableEnterpriseDeliveryApiError(message: string): string {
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
    return '简历不存在';
  }

  if (/[\u4e00-\u9fff]/.test(message) && !message.includes('接口')) {
    return message;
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

function resolveEnterpriseDeliveryApiUrl(path: string): string {
  const apiPath = path.startsWith('/') ? path : `/${path}`;
  return deliveryApiBaseUrl ? `${deliveryApiBaseUrl}${apiPath}` : `/api/v1${apiPath}`;
}

async function resolveEnterpriseDeliveryApiErrorMessage(response: Response): Promise<string> {
  try {
    const payload = await response.json() as { message?: string; error?: { message?: string } };
    return toReadableEnterpriseDeliveryApiError(
      payload.error?.message ?? payload.message ?? `投递接口请求失败：${response.status}`,
    );
  } catch {
    return `投递接口请求失败：${response.status}`;
  }
}
