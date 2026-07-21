import { Body, Controller, Get, Inject, Param, Post, Query, Req } from '@nestjs/common';
import { InterviewStatus } from '@nuanyi/shared-kernel';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { PageResponseDto } from '../../../../common/dto/pagination.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { RequestContext } from '../../../foundation/auth/request-context';
import { AdminInterviewApplicationService } from './interview.application-service';
import {
  AdminInterviewDetailDto,
  AdminInterviewListItemDto,
  AdminInterviewQueryDto,
  AdminInterviewResultRequestDto,
  FollowAdminInterviewRequestDto,
} from './interview.dto';

@Controller('admin/interviews')
export class AdminInterviewController {
  constructor(
    @Inject(AdminInterviewApplicationService)
    private readonly interviewService: AdminInterviewApplicationService,
  ) {}

  @Get()
  @RequireRoutePermission('admin.interviews.list')
  async list(
    @Req() request: { requestContext: RequestContext },
    @Query() query: AdminInterviewQueryDto,
  ): Promise<ApiResponseDto<PageResponseDto<AdminInterviewListItemDto>>> {
    return ok(await this.interviewService.list(request.requestContext, query));
  }

  @Get(':interviewId')
  @RequireRoutePermission('admin.interviews.detail')
  async get(
    @Param('interviewId') interviewId: string,
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<AdminInterviewDetailDto>> {
    return ok(await this.interviewService.getDetail(request.requestContext, interviewId));
  }

  @Post(':interviewId/follow-records')
  @RequireRoutePermission('admin.applicationLeads.follow')
  async follow(
    @Param('interviewId') interviewId: string,
    @Req() request: { requestContext: RequestContext },
    @Body() body: FollowAdminInterviewRequestDto,
  ): Promise<ApiResponseDto<AdminInterviewDetailDto>> {
    return ok(await this.interviewService.follow(request.requestContext, interviewId, body));
  }

  @Post(':interviewId/mark-passed')
  @RequireRoutePermission('admin.applicationLeads.complete')
  async markPassed(
    @Param('interviewId') interviewId: string,
    @Req() request: { requestContext: RequestContext },
    @Body() body: AdminInterviewResultRequestDto,
  ) {
    return ok(await this.interviewService.markPassed(request.requestContext, interviewId, body));
  }

  @Post(':interviewId/mark-not-passed')
  @RequireRoutePermission('admin.applicationLeads.complete')
  async markNotPassed(
    @Param('interviewId') interviewId: string,
    @Req() request: { requestContext: RequestContext },
    @Body() body: AdminInterviewResultRequestDto,
  ) {
    return ok(await this.interviewService.markNotPassed(request.requestContext, interviewId, body));
  }

  @Post(':interviewId/set-status')
  @RequireRoutePermission('admin.applicationLeads.complete')
  async setStatus(
    @Param('interviewId') interviewId: string,
    @Req() request: { requestContext: RequestContext },
    @Body() body: AdminInterviewResultRequestDto & { status?: InterviewStatus },
  ) {
    return ok(await this.interviewService.setStatus(request.requestContext, interviewId, body));
  }
}
