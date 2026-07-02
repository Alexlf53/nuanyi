import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { PageResponseDto } from '../../../../common/dto/pagination.dto';
import {
  EnterpriseApplicationQuery,
  ResumeLeadDomainService,
} from '../../../domain/applications/resume-lead.domain-service';
import {
  toEnterpriseApplicationActionResult,
  toEnterpriseApplicationDetail,
  toEnterpriseApplicationListItem,
} from '../../resume-lead.mapper';
import {
  EnterpriseApplicationActionResultDto,
  EnterpriseApplicationDetailDto,
  EnterpriseApplicationListItemDto,
  InviteEnterpriseApplicationInterviewRequestDto,
  MarkEnterpriseApplicationNotSuitableRequestDto,
  MarkEnterpriseApplicationSuitableRequestDto,
} from './application.dto';

@Injectable()
export class EnterpriseApplicationApplicationService {
  constructor(
    @Inject(ResumeLeadDomainService)
    private readonly domainService: ResumeLeadDomainService,
  ) {}

  list(
    scope: { companyId: string | undefined; accountId: string | undefined },
    query: EnterpriseApplicationQuery,
  ): PageResponseDto<EnterpriseApplicationListItemDto> {
    const page = this.domainService.listEnterpriseApplications(scope, query);

    return {
      items: page.items.map(toEnterpriseApplicationListItem),
      pagination: page.pagination,
    };
  }

  getDetail(
    scope: { companyId: string | undefined; accountId: string | undefined },
    applicationId: string,
  ): EnterpriseApplicationDetailDto {
    return toEnterpriseApplicationDetail(this.domainService.getEnterpriseApplication(scope, applicationId));
  }

  markSuitable(
    scope: { companyId: string | undefined; accountId: string | undefined },
    applicationId: string,
    body: MarkEnterpriseApplicationSuitableRequestDto | undefined,
  ): EnterpriseApplicationActionResultDto {
    try {
      return toEnterpriseApplicationActionResult(
        this.domainService.markEnterpriseApplicationSuitable(scope, applicationId, body ?? {}),
      );
    } catch (error) {
      mapEnterpriseApplicationActionError(error);
    }
  }

  markNotSuitable(
    scope: { companyId: string | undefined; accountId: string | undefined },
    applicationId: string,
    body: MarkEnterpriseApplicationNotSuitableRequestDto | undefined,
  ): EnterpriseApplicationActionResultDto {
    try {
      return toEnterpriseApplicationActionResult(
        this.domainService.markEnterpriseApplicationNotSuitable(scope, applicationId, body ?? {}),
      );
    } catch (error) {
      mapEnterpriseApplicationActionError(error);
    }
  }

  inviteInterview(
    scope: { companyId: string | undefined; accountId: string | undefined },
    applicationId: string,
    body: InviteEnterpriseApplicationInterviewRequestDto | undefined,
  ): EnterpriseApplicationActionResultDto {
    try {
      const { application, interview } = this.domainService.inviteEnterpriseApplicationInterview(
        scope,
        applicationId,
        body ?? {},
      );

      return toEnterpriseApplicationActionResult(application, interview);
    } catch (error) {
      mapEnterpriseApplicationActionError(error);
    }
  }
}

function mapEnterpriseApplicationActionError(error: unknown): never {
  const message = error instanceof Error ? error.message : 'Enterprise application action failed';

  if (message === 'Application not found') {
    throw new NotFoundException(message);
  }

  throw new BadRequestException(message);
}
