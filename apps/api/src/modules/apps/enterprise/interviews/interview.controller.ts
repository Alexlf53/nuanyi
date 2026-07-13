import { Body, Controller, Get, Headers, Inject, Param, Post, Query } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { PageResponseDto } from '../../../../common/dto/pagination.dto';
import { EnterpriseInterviewApplicationService } from './interview.application-service';
import {
  EnterpriseInterviewDetailDto,
  EnterpriseInterviewListItemDto,
  EnterpriseInterviewQueryDto,
  InterviewActionRequestDto,
  InterviewActionResultDto,
  ReinviteEnterpriseApplicationInterviewResultDto,
} from './interview.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';

@Controller('enterprise/interviews')
export class EnterpriseInterviewController {
  constructor(
    @Inject(EnterpriseInterviewApplicationService)
    private readonly interviewService: EnterpriseInterviewApplicationService,
  ) {}

  @Get()
  @RequireRoutePermission('enterprise.interviews.list')
  async list(
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Query() query: EnterpriseInterviewQueryDto,
  ): Promise<ApiResponseDto<PageResponseDto<EnterpriseInterviewListItemDto>>> {
    return ok(await this.interviewService.list({ companyId, accountId }, query));
  }

  @Get(':interviewId')
  @RequireRoutePermission('enterprise.interviews.detail')
  async get(
    @Param('interviewId') interviewId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
  ): Promise<ApiResponseDto<EnterpriseInterviewDetailDto>> {
    return ok(await this.interviewService.getDetail({ companyId, accountId }, interviewId));
  }

  @Post(':interviewId/actions/cancel')
  @RequireRoutePermission('enterprise.interviews.cancel')
  async cancel(
    @Param('interviewId') interviewId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Body() body: InterviewActionRequestDto,
  ): Promise<ApiResponseDto<InterviewActionResultDto>> {
    return ok(await this.interviewService.cancel({ companyId, accountId }, interviewId, body));
  }

  @Post(':interviewId/actions/mark-pending-interview')
  @RequireRoutePermission('enterprise.interviews.markPending')
  async markPendingInterview(
    @Param('interviewId') interviewId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Body() body: InterviewActionRequestDto,
  ): Promise<ApiResponseDto<InterviewActionResultDto>> {
    return ok(await this.interviewService.markPendingInterview({ companyId, accountId }, interviewId, body));
  }

  @Post(':interviewId/actions/complete')
  @RequireRoutePermission('enterprise.interviews.complete')
  async complete(
    @Param('interviewId') interviewId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Body() body: InterviewActionRequestDto,
  ): Promise<ApiResponseDto<InterviewActionResultDto>> {
    return ok(await this.interviewService.complete({ companyId, accountId }, interviewId, body));
  }

  @Post(':interviewId/actions/mark-passed')
  @RequireRoutePermission('enterprise.interviews.markPassed')
  async markPassed(
    @Param('interviewId') interviewId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Body() body: InterviewActionRequestDto,
  ): Promise<ApiResponseDto<InterviewActionResultDto>> {
    return ok(await this.interviewService.markPassed({ companyId, accountId }, interviewId, body));
  }

  @Post(':interviewId/actions/mark-not-passed')
  @RequireRoutePermission('enterprise.interviews.markNotPassed')
  async markNotPassed(
    @Param('interviewId') interviewId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Body() body: InterviewActionRequestDto,
  ): Promise<ApiResponseDto<InterviewActionResultDto>> {
    return ok(await this.interviewService.markNotPassed({ companyId, accountId }, interviewId, body));
  }

  @Post(':interviewId/actions/reinvite')
  @RequireRoutePermission('enterprise.interviews.reinvite')
  async reinvite(
    @Param('interviewId') interviewId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Body() body: InterviewActionRequestDto,
  ): Promise<ApiResponseDto<ReinviteEnterpriseApplicationInterviewResultDto>> {
    return ok(await this.interviewService.reinvite({ companyId, accountId }, interviewId, body));
  }
}
