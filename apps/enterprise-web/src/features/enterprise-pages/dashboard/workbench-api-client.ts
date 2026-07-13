import type { EnterpriseWorkbenchSummaryDto } from '@nuanyi/shared-kernel';

import type { EnterpriseWorkbenchSessionContext } from './workbench-contract';
import { requestEnterpriseApi } from '../../enterprise-session/enterprise-api-transport';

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
  const payload = await requestEnterpriseApi<T>(path, {
    ...requestInit,
    headers: {
      [enterpriseSessionHeaders.companyId]: sessionContext.companyId,
      [enterpriseSessionHeaders.accountId]: sessionContext.accountId,
      ...requestInit.headers,
    },
    fallbackMessage: '工作台数据暂不可用，请稍后重试',
  });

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
