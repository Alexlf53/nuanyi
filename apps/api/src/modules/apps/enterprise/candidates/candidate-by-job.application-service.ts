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
        activeSort: sort,
      };
    }

    const activeJob = resolveActiveJob(jobOptions, query.jobId);
    const result = await this.jobSearchRepository.search({
      companyId,
      activeJob,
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
        shortlisted: item.shortlisted,
      })),
      pagination: toPageMeta(page, pageSize, result.total),
      jobOptions,
      activeJobId: activeJob.jobId,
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

function resolveActiveJob(
  jobOptions: EnterpriseCandidateByJobListResponseDto['jobOptions'],
  requestedJobId: string | undefined,
) {
  if (!requestedJobId?.trim()) {
    return jobOptions[0]!;
  }

  const matched = jobOptions.find((item) => item.jobId === requestedJobId.trim());
  if (!matched) {
    throw new BadRequestException('jobId 无效');
  }

  return matched;
}
