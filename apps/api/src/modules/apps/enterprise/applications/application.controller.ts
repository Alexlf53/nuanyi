import { Body, Controller, Get, Headers, Inject, Param, Post, Query, Req } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { PageResponseDto } from '../../../../common/dto/pagination.dto';
import { EnterpriseApplicationQuery } from '../../../domain/applications/resume-lead.domain-service';
import { EnterpriseApplicationApplicationService } from './application.application-service';
import {
  CancelEnterpriseApplicationRequestDto,
  EnterpriseApplicationAttachmentDownloadDto,
  EnterpriseApplicationActionResultDto,
  EnterpriseApplicationDetailDto,
  EnterpriseApplicationListItemDto,
  InviteEnterpriseApplicationInterviewRequestDto,
  MarkEnterpriseApplicationViewedRequestDto,
  MarkEnterpriseApplicationNotSuitableRequestDto,
  MarkEnterpriseApplicationSuitableRequestDto,
} from './application.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { RequestContext } from '../../../foundation/auth/request-context';

@Controller('enterprise/applications')
export class EnterpriseApplicationController {
  constructor(
    @Inject(EnterpriseApplicationApplicationService)
    private readonly applicationService: EnterpriseApplicationApplicationService,
  ) {}

  @Get()
  @RequireRoutePermission('enterprise.applications.list')
  async list(
    @Req() request: { requestContext: RequestContext },
    @Query() query: EnterpriseApplicationQuery,
  ): Promise<ApiResponseDto<PageResponseDto<EnterpriseApplicationListItemDto>>> {
    return ok(await this.applicationService.listForRequestContext(request.requestContext, query));
  }

  @Get(':applicationId')
  @RequireRoutePermission('enterprise.applications.detail')
  async get(
    @Param('applicationId') applicationId: string,
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<EnterpriseApplicationDetailDto>> {
    return ok(await this.applicationService.getDetailForRequestContext(request.requestContext, applicationId));
  }

  @Get('attachments/:attachmentId/download')
  @RequireRoutePermission('enterprise.applications.downloadAttachment')
  async downloadAttachment(
    @Param('attachmentId') attachmentId: string,
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<EnterpriseApplicationAttachmentDownloadDto>> {
    return ok(await this.applicationService.getResumeAttachmentDownloadUrlForRequestContext(request.requestContext, attachmentId));
  }

  @Post(':applicationId/actions/mark-suitable')
  @RequireRoutePermission('enterprise.applications.markSuitable')
  async markSuitable(
    @Param('applicationId') applicationId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Body() body: MarkEnterpriseApplicationSuitableRequestDto,
  ): Promise<ApiResponseDto<EnterpriseApplicationActionResultDto>> {
    return ok(await this.applicationService.markSuitable({ companyId, accountId }, applicationId, body));
  }

  @Post(':applicationId/actions/mark-viewed')
  @RequireRoutePermission('enterprise.applications.markSuitable')
  async markViewed(
    @Param('applicationId') applicationId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Body() body: MarkEnterpriseApplicationViewedRequestDto,
  ): Promise<ApiResponseDto<EnterpriseApplicationActionResultDto>> {
    return ok(await this.applicationService.markViewed({ companyId, accountId }, applicationId, body));
  }

  @Post(':applicationId/actions/mark-not-suitable')
  @RequireRoutePermission('enterprise.applications.markNotSuitable')
  async markNotSuitable(
    @Param('applicationId') applicationId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Body() body: MarkEnterpriseApplicationNotSuitableRequestDto,
  ): Promise<ApiResponseDto<EnterpriseApplicationActionResultDto>> {
    return ok(await this.applicationService.markNotSuitable({ companyId, accountId }, applicationId, body));
  }

  @Post(':applicationId/actions/invite-interview')
  @RequireRoutePermission('enterprise.applications.inviteInterview')
  async inviteInterview(
    @Param('applicationId') applicationId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Body() body: InviteEnterpriseApplicationInterviewRequestDto,
  ): Promise<ApiResponseDto<EnterpriseApplicationActionResultDto>> {
    return ok(await this.applicationService.inviteInterview({ companyId, accountId }, applicationId, body));
  }

  @Post(':applicationId/actions/cancel')
  @RequireRoutePermission('enterprise.applications.markNotSuitable')
  async cancel(
    @Param('applicationId') applicationId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Body() body: CancelEnterpriseApplicationRequestDto,
  ): Promise<ApiResponseDto<EnterpriseApplicationActionResultDto>> {
    return ok(await this.applicationService.cancel({ companyId, accountId }, applicationId, body));
  }
}
