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
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';

@Controller('miniapp/interviews')
export class MiniappInterviewController {
  constructor(
    @Inject(MiniappInterviewApplicationService)
    private readonly interviewService: MiniappInterviewApplicationService,
  ) {}

  @Get()
  @RequireRoutePermission('miniapp.interviews.list')
  async list(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
    @Query() query: MiniappInterviewQueryDto,
  ): Promise<ApiResponseDto<PageResponseDto<MiniappInterviewListItemDto>>> {
    return ok(await this.interviewService.list({ userId }, query));
  }

  @Get(':interviewId')
  @RequireRoutePermission('miniapp.interviews.detail')
  async get(
    @Param('interviewId') interviewId: string,
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
  ): Promise<ApiResponseDto<MiniappInterviewDetailDto>> {
    return ok(await this.interviewService.getDetail({ userId }, interviewId));
  }

  @Post(':interviewId/actions/accept')
  @RequireRoutePermission('miniapp.interviews.accept')
  async accept(
    @Param('interviewId') interviewId: string,
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
    @Body() body: InterviewActionRequestDto,
  ): Promise<ApiResponseDto<InterviewActionResultDto>> {
    return ok(await this.interviewService.accept({ userId }, interviewId, body));
  }

  @Post(':interviewId/actions/reject')
  @RequireRoutePermission('miniapp.interviews.reject')
  async reject(
    @Param('interviewId') interviewId: string,
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
    @Body() body: InterviewActionRequestDto,
  ): Promise<ApiResponseDto<InterviewActionResultDto>> {
    return ok(await this.interviewService.reject({ userId }, interviewId, body));
  }
}
