import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { toPageMeta } from '../../../../common/dto/pagination.dto';
import { EnterpriseCandidateQuery, ResumeLeadDomainService } from '../../../domain/applications/resume-lead.domain-service';
import { createDataScopeDeniedException } from '../../../foundation/auth/data-scope-policy';
import { toEnterpriseCandidateDetail, toEnterpriseCandidateListItem } from '../../resume-lead.mapper';
import {
  EnterpriseCandidateDetailDto,
  EnterpriseCandidateListResponseDto,
  EnterpriseCandidateListItemDto,
} from './candidate.dto';
import { EnterpriseCandidateJobSearchRepository } from './candidate-job-search.repository';

@Injectable()
export class EnterpriseCandidateApplicationService {
  constructor(
    @Inject(ResumeLeadDomainService)
    private readonly domainService: ResumeLeadDomainService,
    @Inject(EnterpriseCandidateJobSearchRepository)
    private readonly jobSearchRepository: EnterpriseCandidateJobSearchRepository,
  ) {}

  async list(
    scope: { companyId: string | undefined; accountId: string | undefined },
    query: EnterpriseCandidateQuery,
  ): Promise<EnterpriseCandidateListResponseDto> {
    try {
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
        })),
        pagination: toPageMeta(page, pageSize, result.total),
        jobOptions,
        activeJobId: activeJob.jobId,
        activeSort: sort,
      };
    } catch (error) {
      mapEnterpriseCandidateError(error);
    }
  }

  getDetail(
    scope: { companyId: string | undefined; accountId: string | undefined },
    candidateId: string,
  ): EnterpriseCandidateDetailDto {
    try {
      return toEnterpriseCandidateDetail(this.domainService.getEnterpriseCandidate(scope, candidateId));
    } catch (error) {
      mapEnterpriseCandidateError(error);
    }
  }
}

function requireCompanyId(companyId: string | undefined) {
  if (!companyId?.trim()) {
    throw new Error('Enterprise scope is required');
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
  jobOptions: Array<{
    jobId: string;
    title: string;
    standardJobCode?: string;
    standardJobName?: string;
    updatedAt: string;
  }>,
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

function mapEnterpriseCandidateError(error: unknown): never {
  const message = error instanceof Error ? error.message : 'Enterprise candidate failed';
  if (message === 'Candidate not found') {
    throw new NotFoundException('候选人不存在');
  }
  if (message === 'Candidate access denied') {
    throw createDataScopeDeniedException();
  }
  throw new BadRequestException(message);
}
