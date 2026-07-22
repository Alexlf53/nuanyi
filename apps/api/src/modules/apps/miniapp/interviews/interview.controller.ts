import { Body, Controller, Get, Inject, Param, Post, Query, Req } from '@nestjs/common';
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
import { RequestContext } from '../../../foundation/auth/request-context';

@Controller('miniapp/interviews')
export class MiniappInterviewController {
  constructor(
    @Inject(MiniappInterviewApplicationService)
    private readonly interviewService: MiniappInterviewApplicationService,
  ) {}

  @Get()
  @RequireRoutePermission('miniapp.interviews.list')
  async list(
    @Req() request: { requestContext: RequestContext },
    @Query() query: MiniappInterviewQueryDto,
  ): Promise<ApiResponseDto<PageResponseDto<MiniappInterviewListItemDto>>> {
    return ok(await this.interviewService.list({ userId: request.requestContext.actor.userId }, query));
  }

  @Get(':interviewId')
  @RequireRoutePermission('miniapp.interviews.detail')
  async get(
    @Param('interviewId') interviewId: string,
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<MiniappInterviewDetailDto>> {
    return ok(await this.interviewService.getDetail({ userId: request.requestContext.actor.userId }, interviewId));
  }

  @Post(':interviewId/actions/accept')
  @RequireRoutePermission('miniapp.interviews.accept')
  async accept(
    @Param('interviewId') interviewId: string,
    @Req() request: { requestContext: RequestContext },
    @Body() body: InterviewActionRequestDto,
  ): Promise<ApiResponseDto<InterviewActionResultDto>> {
    return ok(await this.interviewService.accept({ userId: request.requestContext.actor.userId }, interviewId, body));
  }

  @Post(':interviewId/actions/reject')
  @RequireRoutePermission('miniapp.interviews.reject')
  async reject(
    @Param('interviewId') interviewId: string,
    @Req() request: { requestContext: RequestContext },
    @Body() body: InterviewActionRequestDto,
  ): Promise<ApiResponseDto<InterviewActionResultDto>> {
    return ok(await this.interviewService.reject({ userId: request.requestContext.actor.userId }, interviewId, body));
  }
}
