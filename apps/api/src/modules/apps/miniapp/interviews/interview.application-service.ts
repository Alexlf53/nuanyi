import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InterviewStatus } from '@nuanyi/shared-kernel';
import { PageResponseDto } from '../../../../common/dto/pagination.dto';
import { ResumeLeadDomainService } from '../../../domain/applications/resume-lead.domain-service';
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
      const page = await this.domainService.listCandidateInterviewsRead(scope, query);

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
      mapInterviewReadError(error);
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
      return toInterviewActionResult(
        await this.domainService.transitionCandidateInterview(scope, interviewId, {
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
