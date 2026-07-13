import type { CandidateListQuery, CandidateRecord } from './candidate-contract';
import type { CandidateApiDetailDto, CandidateApiListItemDto } from './candidate-mapper';
import { fromCandidateDetailDto, fromCandidateListItemDto } from './candidate-mapper';

type CandidateApiSource = 'mock' | 'api';

interface CandidateApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    message?: string;
  };
}

interface CandidateApiListData {
  items?: CandidateApiListItemDto[];
}

const candidateApiBaseUrl = normalizeClientApiBaseUrl(
  process.env.NEXT_PUBLIC_API_BASE_URL ?? process.env.NEXT_PUBLIC_NUANYI_API_BASE_URL,
);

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
  const response = await fetch(resolveEnterpriseCandidateApiUrl(path), {
    method: 'GET',
    cache: 'no-store',
    headers: {
      'content-type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(await resolveEnterpriseCandidateApiErrorMessage(response));
  }

  const payload = await response.json() as CandidateApiResponse<T>;
  if (!payload.success) {
    throw new Error(payload.error?.message ?? '人才接口返回失败');
  }
  if (payload.data === undefined) {
    throw new Error('人才接口缺少 data 字段');
  }

  return payload.data;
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

function resolveEnterpriseCandidateApiUrl(path: string): string {
  const apiPath = path.startsWith('/') ? path : `/${path}`;
  return candidateApiBaseUrl ? `${candidateApiBaseUrl}${apiPath}` : `/api/v1${apiPath}`;
}

async function resolveEnterpriseCandidateApiErrorMessage(response: Response): Promise<string> {
  try {
    const payload = await response.json() as { message?: string; error?: { message?: string } };
    return payload.error?.message ?? payload.message ?? `人才接口请求失败：${response.status}`;
  } catch {
    return `人才接口请求失败：${response.status}`;
  }
}
