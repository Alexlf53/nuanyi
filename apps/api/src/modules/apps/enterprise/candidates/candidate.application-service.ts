import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { PageResponseDto } from '../../../../common/dto/pagination.dto';
import { EnterpriseCandidateQuery, ResumeLeadDomainService } from '../../../domain/applications/resume-lead.domain-service';
import { createDataScopeDeniedException } from '../../../foundation/auth/data-scope-policy';
import { toEnterpriseCandidateDetail, toEnterpriseCandidateListItem } from '../../resume-lead.mapper';
import {
  EnterpriseCandidateDetailDto,
  EnterpriseCandidateListItemDto,
} from './candidate.dto';

@Injectable()
export class EnterpriseCandidateApplicationService {
  constructor(
    @Inject(ResumeLeadDomainService)
    private readonly domainService: ResumeLeadDomainService,
  ) {}

  list(
    scope: { companyId: string | undefined; accountId: string | undefined },
    query: EnterpriseCandidateQuery,
  ): PageResponseDto<EnterpriseCandidateListItemDto> {
    try {
      const items = this.domainService.listEnterpriseCandidates(scope, query).map(toEnterpriseCandidateListItem);
      return {
        items,
        pagination: {
          page: 1,
          pageSize: items.length,
          totalItems: items.length,
          totalPages: items.length > 0 ? 1 : 0,
        },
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
