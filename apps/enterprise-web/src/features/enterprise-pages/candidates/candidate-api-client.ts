import type { CandidateListQuery, CandidateRecord } from './candidate-contract';
import type { CandidateApiDetailDto, CandidateApiListItemDto } from './candidate-mapper';
import { fromCandidateDetailDto, fromCandidateListItemDto } from './candidate-mapper';
import { requestEnterpriseApi } from '../../enterprise-session/enterprise-api-transport';

type CandidateApiSource = 'mock' | 'api';

interface CandidateApiListData {
  items?: CandidateApiListItemDto[];
}

export function getCandidateApiSource(): CandidateApiSource {
  return process.env.NEXT_PUBLIC_ENTERPRISE_CANDIDATE_API_SOURCE === 'mock' ? 'mock' : 'api';
}

export async function listEnterpriseCandidatesFromApi(query: CandidateListQuery): Promise<CandidateRecord[]> {
  const queryParams = new URLSearchParams({
    _: String(Date.now()),
  });
  if (query.keyword?.trim()) {
    queryParams.set('keyword', query.keyword.trim());
  }

  const data = await requestEnterpriseCandidateApi<CandidateApiListData | CandidateApiListItemDto[]>(
    `/enterprise/candidates?${queryParams.toString()}`,
  );
  const items = Array.isArray(data) ? data : data.items ?? [];
  return items.map(fromCandidateListItemDto);
}

export async function getEnterpriseCandidateFromApi(candidateId: string): Promise<CandidateRecord> {
  const detail = await requestEnterpriseCandidateApi<CandidateApiDetailDto>(`/enterprise/candidates/${candidateId}`);
  return fromCandidateDetailDto(detail);
}

async function requestEnterpriseCandidateApi<T>(path: string): Promise<T> {
  const payload = await requestEnterpriseApi<T>(path, {
    method: 'GET',
    cache: 'no-store',
    fallbackMessage: '人才接口请求失败，请稍后重试。',
  });

  if (!payload.success) {
    throw new Error(payload.error?.message ?? '人才接口返回失败');
  }
  if (payload.data === undefined) {
    throw new Error('人才接口缺少 data 字段');
  }

  return payload.data;
}
