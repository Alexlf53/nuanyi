import type { EnterpriseTalentKeywordSearchResponseDto } from '@nuanyi/shared-kernel';

import { requestEnterpriseApiData } from '../../enterprise-session/enterprise-api-transport';
import type { TalentKeywordSearchQuery, TalentKeywordSearchResult } from './talent-keyword-search-contract';

export function buildTalentKeywordSearchQuery(query: TalentKeywordSearchQuery): URLSearchParams {
  const params = new URLSearchParams({
    sort: query.sort ?? 'match',
    page: String(query.page ?? 1),
    pageSize: String(query.pageSize ?? 10),
  });

  for (const [key, values] of Object.entries(query)) {
    if (!Array.isArray(values)) continue;
    for (const value of values) {
      if (value.trim()) params.append(key, value.trim());
    }
  }
  if (query.salaryMin !== undefined) params.set('salaryMin', String(query.salaryMin));
  if (query.salaryMax !== undefined) params.set('salaryMax', String(query.salaryMax));
  return params;
}

export async function searchEnterpriseTalentByKeyword(query: TalentKeywordSearchQuery): Promise<TalentKeywordSearchResult> {
  const params = buildTalentKeywordSearchQuery(query);
  const payload = await requestEnterpriseApiData<EnterpriseTalentKeywordSearchResponseDto>(
    `/enterprise/talent-search/keyword?${params.toString()}`,
    { method: 'GET', cache: 'no-store', fallbackMessage: '人才搜索暂不可用，请稍后重试。' },
  );
  return {
    items: payload.items.map((item) => ({
      candidateId: item.candidateId,
      candidateName: item.candidateName ?? '未命名候选人',
      highestEducation: item.highestEducation ?? '未填写',
      workYears: item.workYears ?? '未填写',
      expectedSalary: item.expectedSalary ?? '未填写',
      matchScore: item.matchScore,
      updatedAt: item.updatedAt,
    })),
    page: payload.pagination.page,
    pageSize: payload.pagination.pageSize,
    total: payload.pagination.totalItems,
    totalPages: payload.pagination.totalPages,
  };
}
