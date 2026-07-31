import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InterviewStatus } from '@nuanyi/shared-kernel';
import { ResumeLeadDomainService } from '../../../domain/applications/resume-lead.domain-service';
import { createDataScopeDeniedException } from '../../../foundation/auth/data-scope-policy';
import { StationMessageService } from '../../../foundation/messages/station-message.service';
import {
  toEnterpriseInterviewDetail,
  toEnterpriseInterviewListItem,
  toInterviewActionResult,
  toReinviteInterviewResult,
} from '../../resume-lead.mapper';
import {
  EnterpriseInterviewDetailDto,
  EnterpriseInterviewListDto,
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
    @Inject(StationMessageService)
    private readonly stationMessageService: StationMessageService,
  ) {}

  list(
    scope: { companyId: string | undefined; accountId: string | undefined },
    query: EnterpriseInterviewQueryDto,
  ): Promise<EnterpriseInterviewListDto> {
    return this.listRead(scope, query);
  }

  async listRead(
    scope: { companyId: string | undefined; accountId: string | undefined },
    query: EnterpriseInterviewQueryDto,
  ): Promise<EnterpriseInterviewListDto> {
    try {
      const page = await this.domainService.listEnterpriseInterviewsRead(scope, query);

      return {
        items: page.items.map(toEnterpriseInterviewListItem),
        pagination: page.pagination,
        statusCounts: page.statusCounts,
      };
    } catch (error) {
      return await mapInterviewReadError(this.domainService, '', error);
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
      return await mapInterviewReadError(this.domainService, interviewId, error);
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

  async complete(
    scope: { companyId: string | undefined; accountId: string | undefined },
    interviewId: string,
    body: InterviewActionRequestDto | undefined,
  ): Promise<InterviewActionResultDto> {
    return this.markPassed(scope, interviewId, body);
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
          interviewLink: body?.interviewLink,
          interviewLocation: body?.interviewLocation,
          remark: body?.remark,
        },
      );

      return toReinviteInterviewResult(previousInterview, interview);
    } catch (error) {
      return await mapInterviewActionError(this.domainService, interviewId, error);
    }
  }

  private async transition(
    scope: { companyId: string | undefined; accountId: string | undefined },
    interviewId: string,
    status: InterviewStatus,
    body: InterviewActionRequestDto | undefined,
  ): Promise<InterviewActionResultDto> {
    try {
      const interview = await this.domainService.transitionInterview(scope, interviewId, {
        status,
        remark: body?.remark,
      });
      const detail = await this.domainService.getEnterpriseInterviewDetailRead(scope, interviewId);
      const title =
        status === InterviewStatus.Cancelled
          ? '面试已取消'
          : status === InterviewStatus.Passed
            ? '面试结果已更新'
            : status === InterviewStatus.NotPassed
              ? '面试结果已更新'
              : '面试状态已更新';
      const summary =
        status === InterviewStatus.Cancelled
          ? '企业已取消本次面试安排。'
          : status === InterviewStatus.Passed
            ? '您的面试结果为通过。'
            : status === InterviewStatus.NotPassed
              ? '您的面试结果为未通过。'
              : '您的面试状态已有更新。';
      await this.stationMessageService.push({
        userId: detail.application.userId,
        type: 'interview',
        title,
        summary,
        relatedType: 'interview',
        relatedId: interview.interviewId,
      });
      return toInterviewActionResult(interview);
    } catch (error) {
      return await mapInterviewActionError(this.domainService, interviewId, error);
    }
  }
}

async function mapInterviewActionError(
  domainService: ResumeLeadDomainService,
  interviewId: string,
  error: unknown,
): Promise<never> {
  const message = error instanceof Error ? error.message : 'Interview action failed';

  if (message === 'Interview not found') {
    if (await domainService.hasInterviewRead(interviewId)) {
      throw createDataScopeDeniedException();
    }
    throw new NotFoundException(message);
  }

  throw new BadRequestException(message);
}

async function mapInterviewReadError(
  domainService: ResumeLeadDomainService,
  interviewId: string,
  error: unknown,
): Promise<never> {
  const message = error instanceof Error ? error.message : 'Interview read failed';

  if (message === 'Interview not found') {
    if (await domainService.hasInterviewRead(interviewId)) {
      throw createDataScopeDeniedException();
    }
    throw new NotFoundException(message);
  }

  if (message === 'Application not found') {
    throw new NotFoundException(message);
  }

  throw new BadRequestException(message);
}
