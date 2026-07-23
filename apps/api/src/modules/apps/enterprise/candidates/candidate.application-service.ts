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
    @Inject(ResumeLeadDomainService) private readonly domainService: ResumeLeadDomainService,
  ) {}

  async list(
    scope: { companyId: string | undefined; accountId: string | undefined },
    query: EnterpriseCandidateQuery,
  ): Promise<PageResponseDto<EnterpriseCandidateListItemDto>> {
    try {
      const result = await this.domainService.listEnterpriseCandidatesRead(scope, query);
      return {
        items: result.items.map(toEnterpriseCandidateListItem),
        pagination: result.pagination,
      };
    } catch (error) {
      mapEnterpriseCandidateError(error);
    }
  }

  async getDetail(
    scope: { companyId: string | undefined; accountId: string | undefined },
    candidateId: string,
  ): Promise<EnterpriseCandidateDetailDto> {
    try {
      return toEnterpriseCandidateDetail(await this.domainService.getEnterpriseCandidateRead(scope, candidateId));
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
