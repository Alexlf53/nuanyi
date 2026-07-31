import type {
  EnterpriseResumeContactField,
  EnterpriseResumeContactRevealResponseDto,
  JobPostingDto,
} from '@nuanyi/shared-kernel';

import type { EnterpriseDeliverySessionContext, DeliveryDetailRecord, DeliveryListQuery, DeliveryListResult, DeliveryRecord } from './delivery-contract';
import type { DeliveryApiDetailDto, DeliveryApiListItemDto } from './delivery-mapper';
import { fromEnterpriseApplicationDetailDto, fromEnterpriseApplicationListItemDto } from './delivery-mapper';
import {
  requestEnterpriseApiFile,
  requestEnterpriseApiData,
  requestEnterpriseApiDataWithError,
} from '../../enterprise-session/enterprise-api-transport';

interface DeliveryApiListData {
  items?: DeliveryApiListItemDto[];
  pagination?: {
    totalItems?: number;
    page?: number;
    pageSize?: number;
  };
}

const enterpriseDeliveryContactReadErrorMessage = '联系方式读取失败，请稍后重试。';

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

  const data = await requestEnterpriseDeliveryApi<DeliveryApiListData>(
    `/enterprise/applications?${queryParams.toString()}`,
    {
      method: 'GET',
      cache: 'no-store',
      sessionContext,
    },
  );

  if (!data.items || !data.pagination || data.pagination.totalItems === undefined || data.pagination.page === undefined || data.pagination.pageSize === undefined) {
    throw new Error('简历列表接口分页数据不完整');
  }
  return {
    items: data.items.map(fromEnterpriseApplicationListItemDto),
    total: data.pagination.totalItems,
    page: data.pagination.page,
    pageSize: data.pagination.pageSize,
  };
}

export async function getEnterpriseDeliveryFromApi(
  deliveryId: string,
  sessionContext: EnterpriseDeliverySessionContext,
): Promise<DeliveryDetailRecord> {
  const detail = await requestEnterpriseDeliveryApi<DeliveryApiDetailDto>(`/enterprise/applications/${deliveryId}`, {
    method: 'GET',
    cache: 'no-store',
    sessionContext,
  });
  return fromEnterpriseApplicationDetailDto(detail);
}

export async function getEnterpriseDeliveryJobAddress(
  jobId: string,
  sessionContext: EnterpriseDeliverySessionContext,
): Promise<string> {
  const job = await requestEnterpriseDeliveryApi<Pick<JobPostingDto, 'address'>>(
    `/enterprise/jobs/${encodeURIComponent(jobId)}`,
    {
      method: 'GET',
      cache: 'no-store',
      sessionContext,
    },
  );
  return job.address;
}

export async function revealEnterpriseDeliveryContact(
  candidateId: string,
  field: EnterpriseResumeContactField,
  sessionContext: EnterpriseDeliverySessionContext,
): Promise<string> {
  const result = await requestEnterpriseApiData<EnterpriseResumeContactRevealResponseDto>(
    `/enterprise/candidates/${encodeURIComponent(candidateId)}/contact?field=${field}`,
    {
      method: 'GET',
      cache: 'no-store',
      fallbackMessage: enterpriseDeliveryContactReadErrorMessage,
      sessionContext,
    },
  );
  return result.value;
}

export async function downloadEnterpriseDeliveryAttachment(
  attachmentId: string,
  sessionContext: EnterpriseDeliverySessionContext,
): Promise<Blob> {
  const data = await requestEnterpriseApiData<{ attachmentId: string; downloadUrl: string }>(
    `/enterprise/applications/attachments/${encodeURIComponent(attachmentId)}/download`,
    {
      method: 'GET',
      cache: 'no-store',
      fallbackMessage: '附件下载暂不可用，请稍后重试。',
      sessionContext,
    },
  );

  return requestEnterpriseApiFile(data.downloadUrl, {
    method: 'GET',
    cache: 'no-store',
    fallbackMessage: '附件下载暂不可用，请稍后重试。',
    sessionContext,
  });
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
  return requestEnterpriseApiDataWithError<T>(path, { ...init, fallbackMessage: '投递接口暂不可用，请稍后重试。', mapError: toReadableEnterpriseDeliveryApiError });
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
