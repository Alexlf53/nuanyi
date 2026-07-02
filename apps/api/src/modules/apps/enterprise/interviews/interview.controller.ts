import { Body, Controller, Headers, Inject, Param, Post } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { EnterpriseInterviewApplicationService } from './interview.application-service';
import {
  InterviewActionRequestDto,
  InterviewActionResultDto,
  ReinviteEnterpriseApplicationInterviewResultDto,
} from './interview.dto';

@Controller('enterprise/interviews')
export class EnterpriseInterviewController {
  constructor(
    @Inject(EnterpriseInterviewApplicationService)
    private readonly interviewService: EnterpriseInterviewApplicationService,
  ) {}

  @Post(':interviewId/actions/cancel')
  cancel(
    @Param('interviewId') interviewId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Body() body: InterviewActionRequestDto,
  ): ApiResponseDto<InterviewActionResultDto> {
    return ok(this.interviewService.cancel({ companyId, accountId }, interviewId, body));
  }

  @Post(':interviewId/actions/mark-pending-interview')
  markPendingInterview(
    @Param('interviewId') interviewId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Body() body: InterviewActionRequestDto,
  ): ApiResponseDto<InterviewActionResultDto> {
    return ok(this.interviewService.markPendingInterview({ companyId, accountId }, interviewId, body));
  }

  @Post(':interviewId/actions/complete')
  complete(
    @Param('interviewId') interviewId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Body() body: InterviewActionRequestDto,
  ): ApiResponseDto<InterviewActionResultDto> {
    return ok(this.interviewService.complete({ companyId, accountId }, interviewId, body));
  }

  @Post(':interviewId/actions/mark-passed')
  markPassed(
    @Param('interviewId') interviewId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Body() body: InterviewActionRequestDto,
  ): ApiResponseDto<InterviewActionResultDto> {
    return ok(this.interviewService.markPassed({ companyId, accountId }, interviewId, body));
  }

  @Post(':interviewId/actions/mark-not-passed')
  markNotPassed(
    @Param('interviewId') interviewId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Body() body: InterviewActionRequestDto,
  ): ApiResponseDto<InterviewActionResultDto> {
    return ok(this.interviewService.markNotPassed({ companyId, accountId }, interviewId, body));
  }

  @Post(':interviewId/actions/reinvite')
  reinvite(
    @Param('interviewId') interviewId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Body() body: InterviewActionRequestDto,
  ): ApiResponseDto<ReinviteEnterpriseApplicationInterviewResultDto> {
    return ok(this.interviewService.reinvite({ companyId, accountId }, interviewId, body));
  }
}
