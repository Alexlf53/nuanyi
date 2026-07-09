import { Body, Controller, Get, Headers, Inject, Param, Post, Query } from '@nestjs/common';
import { InterviewStatus } from '@nuanyi/shared-kernel';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { PageResponseDto } from '../../../../common/dto/pagination.dto';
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
  async list(
    @Headers('x-admin-session-account-id') accountId: string | undefined,
    @Query() query: AdminInterviewQueryDto,
  ): Promise<ApiResponseDto<PageResponseDto<AdminInterviewListItemDto>>> {
    return ok(await this.interviewService.list({ accountId }, query));
  }

  @Get(':interviewId')
  async get(
    @Param('interviewId') interviewId: string,
    @Headers('x-admin-session-account-id') accountId: string | undefined,
  ): Promise<ApiResponseDto<AdminInterviewDetailDto>> {
    return ok(await this.interviewService.getDetail({ accountId }, interviewId));
  }

  @Post(':interviewId/follow-records')
  async follow(
    @Param('interviewId') interviewId: string,
    @Headers('x-admin-session-account-id') accountId: string | undefined,
    @Headers('x-admin-session-role-code') roleCode: string | undefined,
    @Body() body: FollowAdminInterviewRequestDto,
  ): Promise<ApiResponseDto<AdminInterviewDetailDto>> {
    return ok(await this.interviewService.follow({ accountId, roleCode }, interviewId, body));
  }

  @Post(':interviewId/mark-passed')
  async markPassed(
    @Param('interviewId') interviewId: string,
    @Headers('x-admin-session-account-id') accountId: string | undefined,
    @Headers('x-admin-session-role-code') roleCode: string | undefined,
    @Body() body: AdminInterviewResultRequestDto,
  ) {
    return ok(await this.interviewService.markPassed({ accountId, roleCode }, interviewId, body));
  }

  @Post(':interviewId/mark-not-passed')
  async markNotPassed(
    @Param('interviewId') interviewId: string,
    @Headers('x-admin-session-account-id') accountId: string | undefined,
    @Headers('x-admin-session-role-code') roleCode: string | undefined,
    @Body() body: AdminInterviewResultRequestDto,
  ) {
    return ok(await this.interviewService.markNotPassed({ accountId, roleCode }, interviewId, body));
  }

  @Post(':interviewId/set-status')
  async setStatus(
    @Param('interviewId') interviewId: string,
    @Headers('x-admin-session-account-id') accountId: string | undefined,
    @Headers('x-admin-session-role-code') roleCode: string | undefined,
    @Body() body: AdminInterviewResultRequestDto & { status?: InterviewStatus },
  ) {
    return ok(await this.interviewService.setStatus({ accountId, roleCode }, interviewId, body));
  }
}
