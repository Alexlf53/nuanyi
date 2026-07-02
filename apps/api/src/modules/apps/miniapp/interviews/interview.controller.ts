import { Body, Controller, Headers, Inject, Param, Post } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { MiniappInterviewApplicationService } from './interview.application-service';
import { InterviewActionRequestDto, InterviewActionResultDto } from './interview.dto';

@Controller('miniapp/interviews')
export class MiniappInterviewController {
  constructor(
    @Inject(MiniappInterviewApplicationService)
    private readonly interviewService: MiniappInterviewApplicationService,
  ) {}

  @Post(':interviewId/actions/accept')
  accept(
    @Param('interviewId') interviewId: string,
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
    @Body() body: InterviewActionRequestDto,
  ): ApiResponseDto<InterviewActionResultDto> {
    return ok(this.interviewService.accept({ userId }, interviewId, body));
  }

  @Post(':interviewId/actions/reject')
  reject(
    @Param('interviewId') interviewId: string,
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
    @Body() body: InterviewActionRequestDto,
  ): ApiResponseDto<InterviewActionResultDto> {
    return ok(this.interviewService.reject({ userId }, interviewId, body));
  }
}
