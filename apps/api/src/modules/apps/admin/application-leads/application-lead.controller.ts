import { Body, Controller, Get, Headers, Inject, Param, Post, Query } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { PageResponseDto } from '../../../../common/dto/pagination.dto';
import { AdminLeadQuery } from '../../../domain/applications/resume-lead.domain-service';
import { AdminApplicationLeadApplicationService } from './application-lead.application-service';
import {
  AdminApplicationLeadDetailDto,
  AdminApplicationLeadListItemDto,
  AssignApplicationLeadRequestDto,
  CompleteApplicationLeadRequestDto,
  FollowApplicationLeadRequestDto,
  OverrideApplicationLeadStatusRequestDto,
} from './application-lead.dto';

@Controller('admin/application-leads')
export class AdminApplicationLeadController {
  constructor(
    @Inject(AdminApplicationLeadApplicationService)
    private readonly applicationService: AdminApplicationLeadApplicationService,
  ) {}

  @Get()
  async list(
    @Headers('x-admin-session-account-id') accountId: string | undefined,
    @Query() query: AdminLeadQuery,
  ): Promise<ApiResponseDto<PageResponseDto<AdminApplicationLeadListItemDto>>> {
    return ok(await this.applicationService.list({ accountId }, query));
  }

  @Get(':leadId')
  async get(
    @Param('leadId') leadId: string,
    @Headers('x-admin-session-account-id') accountId: string | undefined,
  ): Promise<ApiResponseDto<AdminApplicationLeadDetailDto>> {
    return ok(await this.applicationService.getDetail({ accountId }, leadId));
  }

  @Post(':leadId/assign')
  async assign(
    @Param('leadId') leadId: string,
    @Headers('x-admin-session-account-id') accountId: string | undefined,
    @Headers('x-admin-session-role-code') roleCode: string | undefined,
    @Body() body: AssignApplicationLeadRequestDto,
  ): Promise<ApiResponseDto<AdminApplicationLeadDetailDto>> {
    return ok(await this.applicationService.assign({ accountId, roleCode }, leadId, body));
  }

  @Post(':leadId/follow-records')
  async follow(
    @Param('leadId') leadId: string,
    @Headers('x-admin-session-account-id') accountId: string | undefined,
    @Headers('x-admin-session-role-code') roleCode: string | undefined,
    @Body() body: FollowApplicationLeadRequestDto,
  ): Promise<ApiResponseDto<AdminApplicationLeadDetailDto>> {
    return ok(await this.applicationService.follow({ accountId, roleCode }, leadId, body));
  }

  @Post(':leadId/complete')
  async complete(
    @Param('leadId') leadId: string,
    @Headers('x-admin-session-account-id') accountId: string | undefined,
    @Headers('x-admin-session-role-code') roleCode: string | undefined,
    @Body() body: CompleteApplicationLeadRequestDto,
  ): Promise<ApiResponseDto<AdminApplicationLeadDetailDto>> {
    return ok(await this.applicationService.complete({ accountId, roleCode }, leadId, body));
  }

  @Post(':leadId/override-status')
  async overrideStatus(
    @Param('leadId') leadId: string,
    @Headers('x-admin-session-account-id') accountId: string | undefined,
    @Headers('x-admin-session-role-code') roleCode: string | undefined,
    @Body() body: OverrideApplicationLeadStatusRequestDto,
  ): Promise<ApiResponseDto<AdminApplicationLeadDetailDto>> {
    return ok(await this.applicationService.overrideStatus({ accountId, roleCode }, leadId, body));
  }
}
