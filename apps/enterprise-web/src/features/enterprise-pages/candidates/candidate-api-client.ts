import type {
  CandidateListQuery,
  CandidateListResult,
  CandidateRecord,
  EnterpriseCandidateSessionContext,
} from './candidate-contract';
import type { CandidateApiDetailDto, CandidateApiListItemDto } from './candidate-mapper';
import { fromCandidateDetailDto, fromCandidateListItemDto } from './candidate-mapper';
import { requestEnterpriseApi } from '../../enterprise-session/enterprise-api-transport';

type CandidateApiSource = 'mock' | 'api';

interface CandidateApiListData {
  items: CandidateApiListItemDto[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
}

export function getCandidateApiSource(): CandidateApiSource {
  return process.env.NEXT_PUBLIC_ENTERPRISE_CANDIDATE_API_SOURCE === 'mock' ? 'mock' : 'api';
}

export function ensureEnterpriseCandidateSessionContext(
  sessionContext: EnterpriseCandidateSessionContext | undefined,
): asserts sessionContext is EnterpriseCandidateSessionContext {
  if (
    !sessionContext?.companyId
    || !sessionContext.accountId
    || !sessionContext.companyName
    || !sessionContext.companyAuthStatus
  ) {
    throw new Error('人才接口缺少企业登录上下文');
  }
}

export async function listEnterpriseCandidatesFromApi(
  query: CandidateListQuery,
  sessionContext: EnterpriseCandidateSessionContext,
): Promise<CandidateListResult> {
  const queryParams = buildEnterpriseCandidateApiListQuery(query);

  const data = await requestEnterpriseCandidateApi<CandidateApiListData>(
    `/enterprise/candidates?${queryParams.toString()}`,
    sessionContext,
  );
  return {
    items: data.items.map(fromCandidateListItemDto),
    page: data.pagination.page,
    pageSize: data.pagination.pageSize,
    total: data.pagination.totalItems,
    totalPages: data.pagination.totalPages,
  };
}

export function buildEnterpriseCandidateApiListQuery(query: CandidateListQuery): URLSearchParams {
  const queryParams = new URLSearchParams({
    page: String(query.page ?? 1),
    pageSize: String(query.pageSize ?? 10),
    _: String(Date.now()),
  });
  const keyword = query.keyword?.trim();
  if (keyword) {
    queryParams.set('keyword', keyword);
  }

  return queryParams;
}

export async function getEnterpriseCandidateFromApi(
  candidateId: string,
  sessionContext: EnterpriseCandidateSessionContext,
): Promise<CandidateRecord> {
  const detail = await requestEnterpriseCandidateApi<CandidateApiDetailDto>(
    `/enterprise/candidates/${candidateId}`,
    sessionContext,
  );
  return fromCandidateDetailDto(detail);
}

async function requestEnterpriseCandidateApi<T>(
  path: string,
  sessionContext: EnterpriseCandidateSessionContext,
): Promise<T> {
  const payload = await requestEnterpriseApi<T>(path, {
    method: 'GET',
    cache: 'no-store',
    fallbackMessage: '人才接口请求失败，请稍后重试。',
    sessionContext,
  });

  if (!payload.success) {
    throw new Error(payload.error?.message ?? '人才接口返回失败');
  }
  if (payload.data === undefined) {
    throw new Error('人才接口缺少 data 字段');
  }

  return payload.data;
}
