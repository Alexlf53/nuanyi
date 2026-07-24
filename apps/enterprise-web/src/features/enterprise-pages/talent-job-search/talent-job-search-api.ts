import type {
  EnterpriseCandidateByJobDetailDto,
  EnterpriseCandidateByJobListResponseDto,
  EnterpriseCandidateByJobShortlistWriteResponseDto,
} from '@nuanyi/shared-kernel';

import {
  requestEnterpriseApiData,
  type EnterpriseApiRequestOptions,
  type EnterpriseApiSessionContext,
} from '../../enterprise-session/enterprise-api-transport';
import type { TalentJobSearchQuery, TalentJobSearchResult } from './talent-job-search-contract';

export interface TalentJobSearchRequestOptions extends EnterpriseApiRequestOptions {
  sessionContext?: EnterpriseApiSessionContext;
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

  const items = payload.items.map((item) => ({
    candidateId: item.candidateId,
    candidateName: item.candidateName ?? '未命名候选人',
    highestEducation: item.highestEducation ?? '未填写',
    workYears: item.workYears ?? '未填写',
    expectedSalary: item.expectedSalary ?? '未填写',
    city: item.city ?? '未填写',
    matchScore: item.matchScore,
    matchType: item.matchType,
    updatedAt: item.updatedAt,
    shortlisted: item.shortlisted,
  }));

  return {
    items,
    page: payload.pagination.page,
    pageSize: payload.pagination.pageSize,
    total: payload.pagination.totalItems,
    totalPages: payload.pagination.totalPages,
    jobOptions: payload.jobOptions,
    activeJobId: payload.activeJobId,
    activeSort: payload.activeSort,
  };
}

export async function getEnterpriseTalentByJobDetail(candidateId: string, options?: TalentJobSearchRequestOptions): Promise<EnterpriseCandidateByJobDetailDto> {
  return requestEnterpriseApiData<EnterpriseCandidateByJobDetailDto>(
    `/enterprise/candidates/by-job/${encodeURIComponent(candidateId)}`,
    { method: 'GET', cache: 'no-store', fallbackMessage: '简历详情暂不可用，请稍后重试。', ...options },
  );
}

export function addEnterpriseTalentByJobShortlist(candidateId: string, options?: TalentJobSearchRequestOptions): Promise<EnterpriseCandidateByJobShortlistWriteResponseDto> {
  return requestEnterpriseApiData<EnterpriseCandidateByJobShortlistWriteResponseDto>(
    `/enterprise/candidates/by-job/${encodeURIComponent(candidateId)}/shortlist`,
    { method: 'POST', cache: 'no-store', fallbackMessage: '加入待定失败，请稍后重试。', ...options },
  );
}
