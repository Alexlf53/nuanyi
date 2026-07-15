import type {
  EnterpriseJobAuditStatus,
  EnterpriseJobListQuery,
  EnterpriseJobListResult,
  EnterpriseJobPublishStatus,
  EnterpriseJobRecord,
  EnterpriseJobSessionContext,
} from './job-contract';
import type { StandardJobCatalogItemDto } from '@nuanyi/shared-kernel';
import type {
  EnterpriseJobApiListData,
  EnterpriseJobApiRecord,
  EnterpriseJobApiStatus,
} from './job-mapper';
import { fromEnterpriseJobApiRecord } from './job-mapper';
import { resolveEnterpriseApiError } from '../../enterprise-session/enterprise-api-error';
import {
  buildEnterpriseApiHeaders,
  resolveEnterpriseApiUrl,
} from '../../enterprise-session/enterprise-api-transport';

export type JobApiSource = 'mock' | 'api';

interface JobApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code?: string;
    message?: string;
    details?: unknown;
  };
}

export function getJobApiSource(): JobApiSource {
  return process.env.NEXT_PUBLIC_ENTERPRISE_JOB_API_SOURCE === 'mock' ? 'mock' : 'api';
}

export function ensureEnterpriseJobSessionContext(
  sessionContext: EnterpriseJobSessionContext,
): asserts sessionContext is EnterpriseJobSessionContext {
  if (
    !sessionContext.companyId
    || !sessionContext.companyName
    || !sessionContext.accountId
    || !sessionContext.companyAuthStatus
  ) {
    throw new Error('企业登录态失效，请重新登录后再操作职位');
  }
}

export async function listEnterpriseJobsFromApi(
  query: EnterpriseJobListQuery,
  sessionContext: EnterpriseJobSessionContext,
): Promise<EnterpriseJobListResult> {
  const queryParams = buildEnterpriseJobApiListQuery(query);

  const data = await requestEnterpriseJobApi<EnterpriseJobApiListData | EnterpriseJobApiRecord[]>(
    `/enterprise/jobs?${queryParams.toString()}`,
    {
      method: 'GET',
      cache: 'no-store',
      sessionContext,
    },
  );

  const items = Array.isArray(data) ? data : data.items ?? [];
  return {
    items: items.map(fromEnterpriseJobApiRecord),
    total: Array.isArray(data) ? data.length : data.total ?? items.length,
    page: Array.isArray(data) ? query.page : data.page ?? query.page,
    pageSize: Array.isArray(data) ? query.pageSize : data.pageSize ?? query.pageSize,
    apiReady: true,
  };
}

export async function getEnterpriseJobFromApi(
  jobId: string,
  sessionContext: EnterpriseJobSessionContext,
): Promise<EnterpriseJobRecord> {
  const record = await requestEnterpriseJobApi<EnterpriseJobApiRecord>(`/enterprise/jobs/${jobId}`, {
    method: 'GET',
    cache: 'no-store',
    sessionContext,
  });
  return fromEnterpriseJobApiRecord(record);
}

export async function listEnterpriseStandardJobCatalogFromApi(
  keyword: string | undefined,
  sessionContext: EnterpriseJobSessionContext,
): Promise<StandardJobCatalogItemDto[]> {
  const queryParams = new URLSearchParams();
  if (keyword?.trim()) {
    queryParams.set('keyword', keyword.trim());
  }

  const data = await requestEnterpriseJobApi<{ items?: StandardJobCatalogItemDto[] }>(
    `/enterprise/standard-job-catalog${queryParams.size > 0 ? `?${queryParams.toString()}` : ''}`,
    {
      method: 'GET',
      cache: 'no-store',
      sessionContext,
    },
  );

  return data.items ?? [];
}

export function buildEnterpriseJobApiListQuery(query: EnterpriseJobListQuery): URLSearchParams {
  const queryParams = new URLSearchParams({
    page: String(query.page),
    pageSize: String(query.pageSize),
    _: String(Date.now()),
  });

  if (query.keyword?.trim()) {
    queryParams.set('keyword', query.keyword.trim());
  }

  const apiStatus = toEnterpriseJobApiStatusFilter(query);
  if (apiStatus) {
    queryParams.set('status', apiStatus);
  }

  return queryParams;
}

export async function requestEnterpriseJobApi<T>(
  path: string,
  init: RequestInit & { sessionContext: EnterpriseJobSessionContext },
): Promise<T> {
  const { sessionContext, ...requestInit } = init;
  const response = await fetch(resolveEnterpriseApiUrl(path), {
    ...requestInit,
    headers: buildEnterpriseApiHeaders(requestInit.headers, sessionContext),
  });

  if (!response.ok) {
    throw await resolveEnterpriseApiError(response, '职位操作暂不可用，请稍后重试。');
  }

  const payload = await response.json() as JobApiResponse<T>;
  if (!payload.success) {
    throw new Error(toReadableEnterpriseJobApiError(payload.error?.message ?? '职位接口返回失败'));
  }
  if (payload.data === undefined) {
    throw new Error('职位接口缺少 data 字段');
  }

  return payload.data;
}

export function toReadableEnterpriseJobApiError(message: string): string {
  const normalizedMessage = message.toLowerCase();
  if (
    normalizedMessage.includes('internal server error')
    || normalizedMessage.includes('failed to fetch')
    || message.includes('500')
  ) {
    return '系统错误';
  }

  if (
    message.includes('401')
    || message.includes('403')
    || normalizedMessage.includes('unauthorized')
    || normalizedMessage.includes('forbidden')
    || normalizedMessage.includes('scope')
    || message.includes('登录态')
  ) {
    return '请重新登录';
  }

  if (normalizedMessage.includes('not found') || message.includes('404')) {
    return '职位不存在或已被删除';
  }

  if (message.includes('salaryMin') || message.includes('salaryMax') || message.includes('salaryText')) {
    return '职位薪资范围格式不正确';
  }

  if (message.includes('pending_audit')) {
    return '职位已提交平台审核，请刷新后查看最新状态';
  }

  return '职位操作暂不可用';
}

function toEnterpriseJobApiStatusFilter(query: EnterpriseJobListQuery): EnterpriseJobApiStatus | undefined {
  if (query.auditStatus) {
    const auditStatusMap: Record<EnterpriseJobAuditStatus, EnterpriseJobApiStatus> = {
      draft: 'draft',
      platform_pending: 'pending_audit',
      approved: 'approved',
      rejected: 'audit_rejected',
    };
    return auditStatusMap[query.auditStatus];
  }

  if (query.publishStatus) {
    const publishStatusMap: Record<EnterpriseJobPublishStatus, EnterpriseJobApiStatus | undefined> = {
      // ponytail: API status cannot express the full local "待上架" slice
      // because draft/pending/rejected/approved-not-published all share it.
      // Keep that slice client-side instead of narrowing to only draft.
      not_published: undefined,
      published: 'published',
      offline: 'offline',
    };
    return publishStatusMap[query.publishStatus];
  }

  return undefined;
}
