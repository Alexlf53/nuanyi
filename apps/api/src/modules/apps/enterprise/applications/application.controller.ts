import { Body, Controller, Get, Headers, Inject, Param, Post, Query } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { PageResponseDto } from '../../../../common/dto/pagination.dto';
import { EnterpriseApplicationQuery } from '../../../domain/applications/resume-lead.domain-service';
import { EnterpriseApplicationApplicationService } from './application.application-service';
import {
  EnterpriseApplicationActionResultDto,
  EnterpriseApplicationDetailDto,
  EnterpriseApplicationListItemDto,
  InviteEnterpriseApplicationInterviewRequestDto,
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

  @Post(':applicationId/actions/mark-suitable')
  markSuitable(
    @Param('applicationId') applicationId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Body() body: MarkEnterpriseApplicationSuitableRequestDto,
  ): ApiResponseDto<EnterpriseApplicationActionResultDto> {
    return ok(this.applicationService.markSuitable({ companyId, accountId }, applicationId, body));
  }

  @Post(':applicationId/actions/mark-not-suitable')
  markNotSuitable(
    @Param('applicationId') applicationId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Body() body: MarkEnterpriseApplicationNotSuitableRequestDto,
  ): ApiResponseDto<EnterpriseApplicationActionResultDto> {
    return ok(this.applicationService.markNotSuitable({ companyId, accountId }, applicationId, body));
  }

  @Post(':applicationId/actions/invite-interview')
  inviteInterview(
    @Param('applicationId') applicationId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Body() body: InviteEnterpriseApplicationInterviewRequestDto,
  ): ApiResponseDto<EnterpriseApplicationActionResultDto> {
    return ok(this.applicationService.inviteInterview({ companyId, accountId }, applicationId, body));
  }
}
