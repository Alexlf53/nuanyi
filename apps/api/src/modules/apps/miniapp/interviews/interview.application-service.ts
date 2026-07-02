import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InterviewStatus } from '@nuanyi/shared-kernel';
import { ResumeLeadDomainService } from '../../../domain/applications/resume-lead.domain-service';
import { toInterviewActionResult } from '../../resume-lead.mapper';
import { InterviewActionRequestDto, InterviewActionResultDto } from './interview.dto';

@Injectable()
export class MiniappInterviewApplicationService {
  constructor(
    @Inject(ResumeLeadDomainService)
    private readonly domainService: ResumeLeadDomainService,
  ) {}

  accept(
    scope: { userId: string | undefined },
    interviewId: string,
    body: InterviewActionRequestDto | undefined,
  ): InterviewActionResultDto {
    return this.transition(scope, interviewId, InterviewStatus.Accepted, body);
  }

  reject(
    scope: { userId: string | undefined },
    interviewId: string,
    body: InterviewActionRequestDto | undefined,
  ): InterviewActionResultDto {
    return this.transition(scope, interviewId, InterviewStatus.Rejected, body);
  }

  private transition(
    scope: { userId: string | undefined },
    interviewId: string,
    status: InterviewStatus.Accepted | InterviewStatus.Rejected,
    body: InterviewActionRequestDto | undefined,
  ): InterviewActionResultDto {
    try {
      return toInterviewActionResult(
        this.domainService.transitionCandidateInterview(scope, interviewId, {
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
