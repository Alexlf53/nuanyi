import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InterviewStatus } from '@nuanyi/shared-kernel';
import { PageResponseDto } from '../../../../common/dto/pagination.dto';
import { ResumeLeadDomainService } from '../../../domain/applications/resume-lead.domain-service';
import { parseMiniappRecordDateRange } from '../record-date-filter';
import { createDataScopeDeniedException } from '../../../foundation/auth/data-scope-policy';
import { StationMessageService } from '../../../foundation/messages/station-message.service';
import {
  toInterviewActionResult,
  toMiniappInterviewDetail,
  toMiniappInterviewListItem,
} from '../../resume-lead.mapper';
import {
  InterviewActionRequestDto,
  InterviewActionResultDto,
  MiniappInterviewDetailDto,
  MiniappInterviewListItemDto,
  MiniappInterviewQueryDto,
} from './interview.dto';

@Injectable()
export class MiniappInterviewApplicationService {
  constructor(
    @Inject(ResumeLeadDomainService)
    private readonly domainService: ResumeLeadDomainService,
    @Inject(StationMessageService)
    private readonly stationMessageService: StationMessageService,
  ) {}

  list(
    scope: { userId: string | undefined },
    query: MiniappInterviewQueryDto,
  ): Promise<PageResponseDto<MiniappInterviewListItemDto>> {
    return this.listRead(scope, query);
  }

  async listRead(
    scope: { userId: string | undefined },
    query: MiniappInterviewQueryDto,
  ): Promise<PageResponseDto<MiniappInterviewListItemDto>> {
    try {
      const page = await this.domainService.listCandidateInterviewsRead(scope, { ...query, ...parseMiniappRecordDateRange(query) });

      return {
        items: page.items.map(toMiniappInterviewListItem),
        pagination: page.pagination,
      };
    } catch (error) {
      mapInterviewReadError(error);
    }
  }

  getDetail(
    scope: { userId: string | undefined },
    interviewId: string,
  ): Promise<MiniappInterviewDetailDto> {
    return this.getDetailRead(scope, interviewId);
  }

  async getDetailRead(
    scope: { userId: string | undefined },
    interviewId: string,
  ): Promise<MiniappInterviewDetailDto> {
    try {
      return toMiniappInterviewDetail(await this.domainService.getCandidateInterviewDetailRead(scope, interviewId));
    } catch (error) {
      return await mapInterviewDetailReadError(error, interviewId, this.domainService);
    }
  }

  async accept(
    scope: { userId: string | undefined },
    interviewId: string,
    body: InterviewActionRequestDto | undefined,
  ): Promise<InterviewActionResultDto> {
    return this.transition(scope, interviewId, InterviewStatus.PendingInterview, body);
  }

  async reject(
    scope: { userId: string | undefined },
    interviewId: string,
    body: InterviewActionRequestDto | undefined,
  ): Promise<InterviewActionResultDto> {
    return this.transition(scope, interviewId, InterviewStatus.Rejected, body);
  }

  private async transition(
    scope: { userId: string | undefined },
    interviewId: string,
    status: InterviewStatus.PendingInterview | InterviewStatus.Rejected,
    body: InterviewActionRequestDto | undefined,
  ): Promise<InterviewActionResultDto> {
    try {
      const interview = await this.domainService.transitionCandidateInterview(scope, interviewId, {
        status,
        remark: body?.remark,
      });
      const detail = await this.domainService.getCandidateInterviewDetailRead(scope, interviewId);
      await this.stationMessageService.push({
        userId: detail.application.userId,
        type: 'interview',
        title: status === InterviewStatus.PendingInterview ? '您已接受面试邀约' : '您已拒绝面试邀约',
        summary: status === InterviewStatus.PendingInterview ? '面试状态已更新为待面试。' : '面试状态已更新为已拒绝。',
        relatedType: 'interview',
        relatedId: interview.interviewId,
      });
      return toInterviewActionResult(interview);
    } catch (error) {
      return await mapInterviewActionError(error, interviewId, this.domainService);
    }
  }
}

async function mapInterviewActionError(
  error: unknown,
  interviewId: string,
  domainService: ResumeLeadDomainService,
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

function mapInterviewReadError(error: unknown): never {
  const message = error instanceof Error ? error.message : 'Interview read failed';

  if (message === 'Interview not found' || message === 'Application not found') {
    throw new NotFoundException(message);
  }

  throw new BadRequestException(message);
}

async function mapInterviewDetailReadError(
  error: unknown,
  interviewId: string,
  domainService: ResumeLeadDomainService,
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
