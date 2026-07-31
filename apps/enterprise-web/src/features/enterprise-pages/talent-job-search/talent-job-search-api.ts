import type { EnterpriseCandidateByJobListResponseDto } from '@nuanyi/shared-kernel';

import {
  requestEnterpriseApiData,
  type EnterpriseApiRequestOptions,
  type EnterpriseApiSessionContext,
} from '../../enterprise-session/enterprise-api-transport';
import type { TalentJobSearchQuery, TalentJobSearchResult } from './talent-job-search-contract';

export interface TalentJobSearchRequestOptions extends EnterpriseApiRequestOptions {
  sessionContext?: EnterpriseApiSessionContext;
}

export function toTalentJobSearchResult(payload: EnterpriseCandidateByJobListResponseDto): TalentJobSearchResult {
  return {
    items: payload.items.map((item) => ({
      candidateId: item.candidateId,
      candidateName: item.candidateName ?? '未命名候选人',
      highestEducation: item.highestEducation ?? '未填写',
      workYears: item.workYears ?? '未填写',
      expectedSalary: item.expectedSalary ?? '未填写',
      city: item.city ?? '未填写',
      matchScore: item.matchScore,
      matchType: item.matchType,
      updatedAt: item.updatedAt,
    })),
    page: payload.pagination.page,
    pageSize: payload.pagination.pageSize,
    total: payload.pagination.totalItems,
    totalPages: payload.pagination.totalPages,
    jobOptions: payload.jobOptions,
    activeJobId: payload.activeJobId,
    activeSort: payload.activeSort,
  };
}

export function buildTalentJobSearchQuery(query: TalentJobSearchQuery): URLSearchParams {
  const params = new URLSearchParams({
    sort: query.sort ?? 'match',
    page: String(query.page ?? 1),
    pageSize: String(query.pageSize ?? 10),
  });

  for (const [key, value] of Object.entries(query)) {
    if (typeof value !== 'string' || !value.trim() || ['sort', 'page', 'pageSize'].includes(key)) {
      continue;
    }
    params.set(key, value.trim());
  }

  return params;
}

export async function searchEnterpriseTalentByJob(query: TalentJobSearchQuery, options?: TalentJobSearchRequestOptions): Promise<TalentJobSearchResult> {
  const params = buildTalentJobSearchQuery(query);
  const payload = await requestEnterpriseApiData<EnterpriseCandidateByJobListResponseDto>(
    `/enterprise/candidates/by-job?${params.toString()}`,
    { method: 'GET', cache: 'no-store', fallbackMessage: '按职位搜索暂不可用，请稍后重试。', ...options },
  );

  return toTalentJobSearchResult(payload);
}
