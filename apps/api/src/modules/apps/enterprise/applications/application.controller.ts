import { Body, Controller, Get, Headers, Inject, Param, Post, Query } from '@nestjs/common';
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

@Controller('enterprise/applications')
export class EnterpriseApplicationController {
  constructor(
    @Inject(EnterpriseApplicationApplicationService)
    private readonly applicationService: EnterpriseApplicationApplicationService,
  ) {}

  @Get()
  async list(
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Query() query: EnterpriseApplicationQuery,
  ): Promise<ApiResponseDto<PageResponseDto<EnterpriseApplicationListItemDto>>> {
    return ok(await this.applicationService.list({ companyId, accountId }, query));
  }

  @Get(':applicationId')
  async get(
    @Param('applicationId') applicationId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
  ): Promise<ApiResponseDto<EnterpriseApplicationDetailDto>> {
    return ok(await this.applicationService.getDetail({ companyId, accountId }, applicationId));
  }

  @Get('attachments/:attachmentId/download')
  async downloadAttachment(
    @Param('attachmentId') attachmentId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
  ): Promise<ApiResponseDto<EnterpriseApplicationAttachmentDownloadDto>> {
    return ok(await this.applicationService.getResumeAttachmentDownloadUrl({ companyId, accountId }, attachmentId));
  }

  @Post(':applicationId/actions/mark-suitable')
  async markSuitable(
    @Param('applicationId') applicationId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Body() body: MarkEnterpriseApplicationSuitableRequestDto,
  ): Promise<ApiResponseDto<EnterpriseApplicationActionResultDto>> {
    return ok(await this.applicationService.markSuitable({ companyId, accountId }, applicationId, body));
  }

  @Post(':applicationId/actions/mark-viewed')
  async markViewed(
    @Param('applicationId') applicationId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Body() body: MarkEnterpriseApplicationViewedRequestDto,
  ): Promise<ApiResponseDto<EnterpriseApplicationActionResultDto>> {
    return ok(await this.applicationService.markViewed({ companyId, accountId }, applicationId, body));
  }

  @Post(':applicationId/actions/mark-not-suitable')
  async markNotSuitable(
    @Param('applicationId') applicationId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Body() body: MarkEnterpriseApplicationNotSuitableRequestDto,
  ): Promise<ApiResponseDto<EnterpriseApplicationActionResultDto>> {
    return ok(await this.applicationService.markNotSuitable({ companyId, accountId }, applicationId, body));
  }

  @Post(':applicationId/actions/invite-interview')
  async inviteInterview(
    @Param('applicationId') applicationId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Body() body: InviteEnterpriseApplicationInterviewRequestDto,
  ): Promise<ApiResponseDto<EnterpriseApplicationActionResultDto>> {
    return ok(await this.applicationService.inviteInterview({ companyId, accountId }, applicationId, body));
  }

  @Post(':applicationId/actions/cancel')
  async cancel(
    @Param('applicationId') applicationId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Body() body: CancelEnterpriseApplicationRequestDto,
  ): Promise<ApiResponseDto<EnterpriseApplicationActionResultDto>> {
    return ok(await this.applicationService.cancel({ companyId, accountId }, applicationId, body));
  }
}
