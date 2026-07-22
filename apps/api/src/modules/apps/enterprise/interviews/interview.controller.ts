import { Body, Controller, Get, Inject, Param, Post, Query, Req } from '@nestjs/common';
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
import { RequestContext } from '../../../foundation/auth/request-context';
import { EnterpriseSessionService } from '../../../foundation/auth/enterprise-session.service';

@Controller('enterprise/interviews')
export class EnterpriseInterviewController {
  constructor(
    @Inject(EnterpriseInterviewApplicationService)
    private readonly interviewService: EnterpriseInterviewApplicationService,
    @Inject(EnterpriseSessionService) private readonly enterpriseSessionService: EnterpriseSessionService,
  ) {}

  @Get()
  @RequireRoutePermission('enterprise.interviews.list')
  async list(
    @Req() request: { requestContext: RequestContext },
    @Query() query: EnterpriseInterviewQueryDto,
  ): Promise<ApiResponseDto<PageResponseDto<EnterpriseInterviewListItemDto>>> {
    return ok(await this.interviewService.list(enterpriseScope(request, this.enterpriseSessionService), query));
  }

  @Get(':interviewId')
  @RequireRoutePermission('enterprise.interviews.detail')
  async get(
    @Param('interviewId') interviewId: string,
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<EnterpriseInterviewDetailDto>> {
    return ok(await this.interviewService.getDetail(enterpriseScope(request, this.enterpriseSessionService), interviewId));
  }

  @Post(':interviewId/actions/cancel')
  @RequireRoutePermission('enterprise.interviews.cancel')
  async cancel(
    @Param('interviewId') interviewId: string,
    @Req() request: { requestContext: RequestContext },
    @Body() body: InterviewActionRequestDto,
  ): Promise<ApiResponseDto<InterviewActionResultDto>> {
    return ok(await this.interviewService.cancel(enterpriseScope(request, this.enterpriseSessionService), interviewId, body));
  }

  @Post(':interviewId/actions/mark-pending-interview')
  @RequireRoutePermission('enterprise.interviews.markPending')
  async markPendingInterview(
    @Param('interviewId') interviewId: string,
    @Req() request: { requestContext: RequestContext },
    @Body() body: InterviewActionRequestDto,
  ): Promise<ApiResponseDto<InterviewActionResultDto>> {
    return ok(await this.interviewService.markPendingInterview(enterpriseScope(request, this.enterpriseSessionService), interviewId, body));
  }

  @Post(':interviewId/actions/complete')
  @RequireRoutePermission('enterprise.interviews.complete')
  async complete(
    @Param('interviewId') interviewId: string,
    @Req() request: { requestContext: RequestContext },
    @Body() body: InterviewActionRequestDto,
  ): Promise<ApiResponseDto<InterviewActionResultDto>> {
    return ok(await this.interviewService.complete(enterpriseScope(request, this.enterpriseSessionService), interviewId, body));
  }

  @Post(':interviewId/actions/mark-passed')
  @RequireRoutePermission('enterprise.interviews.markPassed')
  async markPassed(
    @Param('interviewId') interviewId: string,
    @Req() request: { requestContext: RequestContext },
    @Body() body: InterviewActionRequestDto,
  ): Promise<ApiResponseDto<InterviewActionResultDto>> {
    return ok(await this.interviewService.markPassed(enterpriseScope(request, this.enterpriseSessionService), interviewId, body));
  }

  @Post(':interviewId/actions/mark-not-passed')
  @RequireRoutePermission('enterprise.interviews.markNotPassed')
  async markNotPassed(
    @Param('interviewId') interviewId: string,
    @Req() request: { requestContext: RequestContext },
    @Body() body: InterviewActionRequestDto,
  ): Promise<ApiResponseDto<InterviewActionResultDto>> {
    return ok(await this.interviewService.markNotPassed(enterpriseScope(request, this.enterpriseSessionService), interviewId, body));
  }

  @Post(':interviewId/actions/reinvite')
  @RequireRoutePermission('enterprise.interviews.reinvite')
  async reinvite(
    @Param('interviewId') interviewId: string,
    @Req() request: { requestContext: RequestContext },
    @Body() body: InterviewActionRequestDto,
  ): Promise<ApiResponseDto<ReinviteEnterpriseApplicationInterviewResultDto>> {
    return ok(await this.interviewService.reinvite(enterpriseScope(request, this.enterpriseSessionService), interviewId, body));
  }
}

function enterpriseScope(request: { requestContext: RequestContext }, sessionService: EnterpriseSessionService) {
  const session = sessionService.fromRequestContext(request.requestContext);
  return {
    companyId: session.companyId,
    accountId: session.accountId ?? undefined,
  };
}
