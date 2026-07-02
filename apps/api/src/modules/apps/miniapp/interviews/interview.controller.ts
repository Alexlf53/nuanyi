import { Body, Controller, Get, Headers, Inject, Param, Post, Query } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { PageResponseDto } from '../../../../common/dto/pagination.dto';
import { MiniappInterviewApplicationService } from './interview.application-service';
import {
  InterviewActionRequestDto,
  InterviewActionResultDto,
  MiniappInterviewDetailDto,
  MiniappInterviewListItemDto,
  MiniappInterviewQueryDto,
} from './interview.dto';

@Controller('miniapp/interviews')
export class MiniappInterviewController {
  constructor(
    @Inject(MiniappInterviewApplicationService)
    private readonly interviewService: MiniappInterviewApplicationService,
  ) {}

  @Get()
  list(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
    @Query() query: MiniappInterviewQueryDto,
  ): ApiResponseDto<PageResponseDto<MiniappInterviewListItemDto>> {
    return ok(this.interviewService.list({ userId }, query));
  }

  @Get(':interviewId')
  get(
    @Param('interviewId') interviewId: string,
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
  ): ApiResponseDto<MiniappInterviewDetailDto> {
    return ok(this.interviewService.getDetail({ userId }, interviewId));
  }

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
