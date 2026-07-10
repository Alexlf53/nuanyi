import type { EnterpriseWorkbenchSummaryDto } from '@nuanyi/shared-kernel';

import type { EnterpriseWorkbenchSessionContext } from './workbench-contract';

interface WorkbenchApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    message?: string;
  };
}

const workbenchApiBaseUrl = normalizeClientApiBaseUrl(
  process.env.NEXT_PUBLIC_API_BASE_URL ?? process.env.NEXT_PUBLIC_NUANYI_API_BASE_URL,
);

const enterpriseSessionHeaders = {
  companyId: 'x-enterprise-session-company-id',
  accountId: 'x-enterprise-session-account-id',
} as const;

export async function getEnterpriseWorkbenchSummaryFromApi(
  sessionContext: EnterpriseWorkbenchSessionContext,
): Promise<EnterpriseWorkbenchSummaryDto> {
  return requestEnterpriseWorkbenchApi<EnterpriseWorkbenchSummaryDto>('/enterprise/workbench/summary', {
    method: 'GET',
    cache: 'no-store',
    sessionContext,
  });
}

async function requestEnterpriseWorkbenchApi<T>(
  path: string,
  init: RequestInit & { sessionContext: EnterpriseWorkbenchSessionContext },
): Promise<T> {
  const { sessionContext, ...requestInit } = init;
  const response = await fetch(resolveEnterpriseWorkbenchApiUrl(path), {
    ...requestInit,
    headers: {
      'content-type': 'application/json',
      [enterpriseSessionHeaders.companyId]: sessionContext.companyId,
      [enterpriseSessionHeaders.accountId]: sessionContext.accountId,
      ...requestInit.headers,
    },
  });

  if (!response.ok) {
    throw new Error(await resolveEnterpriseWorkbenchApiErrorMessage(response));
  }

  const payload = await response.json() as WorkbenchApiResponse<T>;
  if (!payload.success) {
    throw new Error(toReadableEnterpriseWorkbenchApiError(payload.error?.message ?? '工作台接口返回失败'));
  }
  if (payload.data === undefined) {
    throw new Error('工作台数据暂不可用，请稍后重试');
  }

  return payload.data;
}

function toReadableEnterpriseWorkbenchApiError(message: string): string {
  const normalizedMessage = message.toLowerCase();
  if (
    normalizedMessage.includes('internal server error')
    || normalizedMessage.includes('failed to fetch')
    || message.includes('500')
  ) {
    return '工作台数据暂不可用，请稍后重试';
  }

  if (
    message.includes('401')
    || message.includes('403')
    || normalizedMessage.includes('unauthorized')
    || normalizedMessage.includes('forbidden')
    || message.includes('登录态')
  ) {
    return '请重新登录后再查看工作台';
  }

  return '工作台数据暂不可用，请稍后重试';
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

function resolveEnterpriseWorkbenchApiUrl(path: string): string {
  const apiPath = path.startsWith('/') ? path : `/${path}`;
  return workbenchApiBaseUrl ? `${workbenchApiBaseUrl}${apiPath}` : `/api/v1${apiPath}`;
}

async function resolveEnterpriseWorkbenchApiErrorMessage(response: Response): Promise<string> {
  try {
    const payload = await response.json() as { message?: string; error?: { message?: string } };
    return toReadableEnterpriseWorkbenchApiError(
      payload.error?.message ?? payload.message ?? `工作台接口请求失败：${response.status}`,
    );
  } catch {
    return toReadableEnterpriseWorkbenchApiError(`工作台接口请求失败：${response.status}`);
  }
}
