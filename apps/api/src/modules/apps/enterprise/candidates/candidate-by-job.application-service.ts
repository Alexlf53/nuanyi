import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { toPageMeta } from '../../../../common/dto/pagination.dto';
import { toEnterpriseCandidateDetail, toEnterpriseCandidateListItem } from '../../resume-lead.mapper';
import { createDataScopeDeniedException } from '../../../foundation/auth/data-scope-policy';
import {
  EnterpriseCandidateByJobDetailDto,
  EnterpriseCandidateByJobListResponseDto,
  EnterpriseCandidateByJobQueryDto,
} from './candidate.dto';
import { EnterpriseCandidateJobSearchRepository } from './candidate-job-search.repository';

@Injectable()
export class EnterpriseCandidateByJobApplicationService {
  constructor(
    @Inject(EnterpriseCandidateJobSearchRepository)
    private readonly jobSearchRepository: EnterpriseCandidateJobSearchRepository,
  ) {}

  async list(
    scope: { companyId: string | undefined },
    query: EnterpriseCandidateByJobQueryDto,
  ): Promise<EnterpriseCandidateByJobListResponseDto> {
    const companyId = requireCompanyId(scope.companyId);
    const page = normalizePositiveInteger(query.page, 1, 'page');
    const pageSize = normalizePositiveInteger(query.pageSize, 20, 'pageSize', 100);
    const sort = query.sort === 'updated_at' ? 'updated_at' : 'match';
    const jobOptions = await this.jobSearchRepository.listPublishedJobs(companyId);

    if (jobOptions.length === 0) {
      return {
        items: [],
        pagination: toPageMeta(page, pageSize, 0),
        jobOptions: [],
        selectedJobIds: [],
        activeSort: sort,
      };
    }

    const selectedJobs = resolveSelectedJobs(jobOptions, query.jobIds);
    const result = await this.jobSearchRepository.search({
      companyId,
      jobs: selectedJobs.length > 0 ? selectedJobs : jobOptions,
      keyword: query.keyword,
      sort,
      page,
      pageSize,
    });

    return {
      items: result.items.map((item) => ({
        ...toEnterpriseCandidateListItem(item.resume),
        candidateId: item.candidateId,
        matchScore: item.matchScore,
        matchType: item.matchType,
        updatedAt: item.updatedAt,
      })),
      pagination: toPageMeta(page, pageSize, result.total),
      jobOptions,
      selectedJobIds: selectedJobs.map((job) => job.jobId),
      activeSort: sort,
    };
  }

  async getDetail(
    scope: { companyId: string | undefined },
    candidateId: string,
  ): Promise<EnterpriseCandidateByJobDetailDto> {
    const companyId = requireCompanyId(scope.companyId);
    const result = await this.jobSearchRepository.findCandidateByPublishedJobMatch(companyId, candidateId);

    if (result.kind === 'not_found') {
      throw new NotFoundException('候选人不存在');
    }
    if (result.kind === 'not_matched') {
      throw createDataScopeDeniedException();
    }

    return {
      ...toEnterpriseCandidateDetail(result.resume),
      candidateId,
      matchingJobs: result.matchingJobs,
    };
  }
}

function requireCompanyId(companyId: string | undefined) {
  if (!companyId?.trim()) {
    throw new BadRequestException('Enterprise scope is required');
  }

  return companyId;
}

function normalizePositiveInteger(
  value: number | string | undefined,
  fallback: number,
  field: 'page' | 'pageSize',
  max?: number,
) {
  const parsed = value === undefined ? fallback : Number(value);

  if (!Number.isInteger(parsed) || parsed < 1 || (max !== undefined && parsed > max)) {
    throw new BadRequestException(`${field} 无效`);
  }

  return parsed;
}

function resolveSelectedJobs(
  jobOptions: EnterpriseCandidateByJobListResponseDto['jobOptions'],
  requestedJobIds: string | string[] | undefined,
) {
  const jobIds = requestedJobIds === undefined
    ? []
    : Array.isArray(requestedJobIds)
      ? requestedJobIds
      : [requestedJobIds];
  if (jobIds.length === 0) {
    return [];
  }

  const selectedIds = new Set(jobIds.map((jobId) => jobId.trim()));
  if (selectedIds.has('') || selectedIds.size !== jobIds.length) {
    throw new BadRequestException('jobIds 无效');
  }

  const selectedJobs = jobOptions.filter((item) => selectedIds.has(item.jobId));
  if (selectedJobs.length !== selectedIds.size) {
    throw new BadRequestException('jobIds 无效');
  }

  return selectedJobs;
}
