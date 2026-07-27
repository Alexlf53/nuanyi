import type {
  EnterpriseJobListQuery,
  EnterpriseJobListResult,
  EnterpriseJobRecord,
  EnterpriseJobSessionContext,
} from './job-contract';
import type { JobCatalogLeafSearchDto, JobCatalogTreeDto } from '@nuanyi/shared-kernel';
import type {
  EnterpriseJobApiListData,
  EnterpriseJobApiRecord,
} from './job-mapper';
import { fromEnterpriseJobApiRecord } from './job-mapper';
import { requestEnterpriseApiDataWithError } from '../../enterprise-session/enterprise-api-transport';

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

  const data = await requestEnterpriseJobApi<EnterpriseJobApiListData>(
    `/enterprise/jobs?${queryParams.toString()}`,
    {
      method: 'GET',
      cache: 'no-store',
      sessionContext,
    },
  );

  if (!data.items || !data.pagination || data.pagination.totalItems === undefined || data.pagination.page === undefined || data.pagination.pageSize === undefined || data.statusCounts === undefined) {
    throw new Error('职位列表接口分页数据不完整');
  }
  return {
    items: data.items.map(fromEnterpriseJobApiRecord),
    total: data.pagination.totalItems,
    page: data.pagination.page,
    pageSize: data.pagination.pageSize,
    statusCounts: data.statusCounts,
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

export async function getEnterpriseJobCatalogTreeFromApi(
  sessionContext: EnterpriseJobSessionContext,
): Promise<JobCatalogTreeDto> {
  return requestEnterpriseJobApi<JobCatalogTreeDto>('/enterprise/job-catalog/tree', {
    method: 'GET',
    cache: 'no-store',
    sessionContext,
  });
}

export async function searchEnterpriseJobCatalogLeavesFromApi(
  keyword: string,
  sessionContext: EnterpriseJobSessionContext,
): Promise<JobCatalogLeafSearchDto> {
  const queryParams = new URLSearchParams();
  queryParams.set('keyword', keyword.trim());
  return requestEnterpriseJobApi<JobCatalogLeafSearchDto>(
    `/enterprise/job-catalog/leaves?${queryParams.toString()}`,
    {
      method: 'GET',
      cache: 'no-store',
      sessionContext,
    },
  );

}

export function buildEnterpriseJobApiListQuery(query: EnterpriseJobListQuery): URLSearchParams {
  const queryParams = new URLSearchParams({
    page: String(query.page),
    pageSize: String(query.pageSize),
  });

  if (query.keyword?.trim()) {
    queryParams.set('keyword', query.keyword.trim());
  }

  if (query.statusGroup) {
    queryParams.set('statusGroup', query.statusGroup);
  }

  return queryParams;
}

export async function requestEnterpriseJobApi<T>(
  path: string,
  init: RequestInit & { sessionContext: EnterpriseJobSessionContext },
): Promise<T> {
  return requestEnterpriseApiDataWithError<T>(path, { ...init, fallbackMessage: '职位操作暂不可用，请稍后重试。', mapError: toReadableEnterpriseJobApiError });
}

export function toReadableEnterpriseJobApiError(message: string): string {
  const normalizedMessage = message.toLowerCase();
  if (
    message.includes('当前账号暂无此操作权限')
    || message.includes('暂无权限')
    || message.includes('403')
    || normalizedMessage.includes('forbidden')
    || normalizedMessage.includes('scope')
  ) {
    return '当前账号暂无此操作权限，请返回工作台或联系管理员。';
  }

  if (
    message.includes('登录状态')
    || message.includes('401')
    || normalizedMessage.includes('unauthorized')
    || message.includes('登录态')
  ) {
    return '登录状态已失效，请重新登录后继续操作。';
  }

  if (
    normalizedMessage.includes('internal server error')
    || normalizedMessage.includes('failed to fetch')
    || message.includes('500')
  ) {
    return '系统错误';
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
