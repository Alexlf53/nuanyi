import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InterviewStatus } from '@nuanyi/shared-kernel';
import { PageResponseDto } from '../../../../common/dto/pagination.dto';
import { ResumeLeadDomainService } from '../../../domain/applications/resume-lead.domain-service';
import {
  toEnterpriseInterviewDetail,
  toEnterpriseInterviewListItem,
  toInterviewActionResult,
  toReinviteInterviewResult,
} from '../../resume-lead.mapper';
import {
  EnterpriseInterviewDetailDto,
  EnterpriseInterviewListItemDto,
  EnterpriseInterviewQueryDto,
  InterviewActionRequestDto,
  InterviewActionResultDto,
  ReinviteEnterpriseApplicationInterviewResultDto,
} from './interview.dto';

@Injectable()
export class EnterpriseInterviewApplicationService {
  constructor(
    @Inject(ResumeLeadDomainService)
    private readonly domainService: ResumeLeadDomainService,
  ) {}

  list(
    scope: { companyId: string | undefined; accountId: string | undefined },
    query: EnterpriseInterviewQueryDto,
  ): Promise<PageResponseDto<EnterpriseInterviewListItemDto>> {
    return this.listRead(scope, query);
  }

  async listRead(
    scope: { companyId: string | undefined; accountId: string | undefined },
    query: EnterpriseInterviewQueryDto,
  ): Promise<PageResponseDto<EnterpriseInterviewListItemDto>> {
    try {
      const page = await this.domainService.listEnterpriseInterviewsRead(scope, query);

      return {
        items: page.items.map(toEnterpriseInterviewListItem),
        pagination: page.pagination,
      };
    } catch (error) {
      mapInterviewReadError(error);
    }
  }

  getDetail(
    scope: { companyId: string | undefined; accountId: string | undefined },
    interviewId: string,
  ): Promise<EnterpriseInterviewDetailDto> {
    return this.getDetailRead(scope, interviewId);
  }

  async getDetailRead(
    scope: { companyId: string | undefined; accountId: string | undefined },
    interviewId: string,
  ): Promise<EnterpriseInterviewDetailDto> {
    try {
      return toEnterpriseInterviewDetail(await this.domainService.getEnterpriseInterviewDetailRead(scope, interviewId));
    } catch (error) {
      mapInterviewReadError(error);
    }
  }

  async cancel(
    scope: { companyId: string | undefined; accountId: string | undefined },
    interviewId: string,
    body: InterviewActionRequestDto | undefined,
  ): Promise<InterviewActionResultDto> {
    return this.transition(scope, interviewId, InterviewStatus.Cancelled, body);
  }

  async markPendingInterview(
    scope: { companyId: string | undefined; accountId: string | undefined },
    interviewId: string,
    body: InterviewActionRequestDto | undefined,
  ): Promise<InterviewActionResultDto> {
    return this.transition(scope, interviewId, InterviewStatus.PendingInterview, body);
  }

  async complete(
    scope: { companyId: string | undefined; accountId: string | undefined },
    interviewId: string,
    body: InterviewActionRequestDto | undefined,
  ): Promise<InterviewActionResultDto> {
    return this.transition(scope, interviewId, InterviewStatus.Completed, body);
  }

  async markPassed(
    scope: { companyId: string | undefined; accountId: string | undefined },
    interviewId: string,
    body: InterviewActionRequestDto | undefined,
  ): Promise<InterviewActionResultDto> {
    return this.transition(scope, interviewId, InterviewStatus.Passed, body);
  }

  async markNotPassed(
    scope: { companyId: string | undefined; accountId: string | undefined },
    interviewId: string,
    body: InterviewActionRequestDto | undefined,
  ): Promise<InterviewActionResultDto> {
    return this.transition(scope, interviewId, InterviewStatus.NotPassed, body);
  }

  async reinvite(
    scope: { companyId: string | undefined; accountId: string | undefined },
    interviewId: string,
    body: InterviewActionRequestDto | undefined,
  ): Promise<ReinviteEnterpriseApplicationInterviewResultDto> {
    try {
      const { previousInterview, interview } = await this.domainService.reinviteEnterpriseApplicationInterview(
        scope,
        interviewId,
        {
          interviewTime: body?.scheduledAt,
          interviewMethod: body?.contactMethod,
          remark: body?.remark,
        },
      );

      return toReinviteInterviewResult(previousInterview, interview);
    } catch (error) {
      mapInterviewActionError(error);
    }
  }

  private async transition(
    scope: { companyId: string | undefined; accountId: string | undefined },
    interviewId: string,
    status: InterviewStatus,
    body: InterviewActionRequestDto | undefined,
  ): Promise<InterviewActionResultDto> {
    try {
      return toInterviewActionResult(
        await this.domainService.transitionInterview(scope, interviewId, {
          status,
          remark: body?.remark,
        }),
      );
    } catch (error) {
      mapInterviewActionError(error);
    }
  }
}

function mapInterviewActionError(error: unknown): never {
  const message = error instanceof Error ? error.message : 'Interview action failed';

  if (message === 'Interview not found') {
    throw new NotFoundException(message);
  }

  throw new BadRequestException(message);
}

function mapInterviewReadError(error: unknown): never {
  const message = error instanceof Error ? error.message : 'Interview read failed';

  if (message === 'Interview not found' || message === 'Application not found') {
    throw new NotFoundException(message);
  }

  throw new BadRequestException(message);
}
