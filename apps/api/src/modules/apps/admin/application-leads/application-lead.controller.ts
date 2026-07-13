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
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';

@Controller('admin/application-leads')
export class AdminApplicationLeadController {
  constructor(
    @Inject(AdminApplicationLeadApplicationService)
    private readonly applicationService: AdminApplicationLeadApplicationService,
  ) {}

  @Get()
  @RequireRoutePermission('admin.applicationLeads.list')
  async list(
    @Headers('x-admin-session-account-id') accountId: string | undefined,
    @Headers('x-admin-session-role-code') roleCode: string | undefined,
    @Query() query: AdminLeadQuery,
  ): Promise<ApiResponseDto<PageResponseDto<AdminApplicationLeadListItemDto>>> {
    return ok(await this.applicationService.list({ accountId, roleCode }, query));
  }

  @Get(':leadId')
  @RequireRoutePermission('admin.applicationLeads.detail')
  async get(
    @Param('leadId') leadId: string,
    @Headers('x-admin-session-account-id') accountId: string | undefined,
    @Headers('x-admin-session-role-code') roleCode: string | undefined,
  ): Promise<ApiResponseDto<AdminApplicationLeadDetailDto>> {
    return ok(await this.applicationService.getDetail({ accountId, roleCode }, leadId));
  }

  @Post(':leadId/assign')
  @RequireRoutePermission('admin.applicationLeads.assign')
  async assign(
    @Param('leadId') leadId: string,
    @Headers('x-admin-session-account-id') accountId: string | undefined,
    @Headers('x-admin-session-role-code') roleCode: string | undefined,
    @Body() body: AssignApplicationLeadRequestDto,
  ): Promise<ApiResponseDto<AdminApplicationLeadDetailDto>> {
    return ok(await this.applicationService.assign({ accountId, roleCode }, leadId, body));
  }

  @Post(':leadId/follow-records')
  @RequireRoutePermission('admin.applicationLeads.follow')
  async follow(
    @Param('leadId') leadId: string,
    @Headers('x-admin-session-account-id') accountId: string | undefined,
    @Headers('x-admin-session-role-code') roleCode: string | undefined,
    @Body() body: FollowApplicationLeadRequestDto,
  ): Promise<ApiResponseDto<AdminApplicationLeadDetailDto>> {
    return ok(await this.applicationService.follow({ accountId, roleCode }, leadId, body));
  }

  @Post(':leadId/complete')
  @RequireRoutePermission('admin.applicationLeads.complete')
  async complete(
    @Param('leadId') leadId: string,
    @Headers('x-admin-session-account-id') accountId: string | undefined,
    @Headers('x-admin-session-role-code') roleCode: string | undefined,
    @Body() body: CompleteApplicationLeadRequestDto,
  ): Promise<ApiResponseDto<AdminApplicationLeadDetailDto>> {
    return ok(await this.applicationService.complete({ accountId, roleCode }, leadId, body));
  }

  @Post(':leadId/override-status')
  @RequireRoutePermission('admin.applicationLeads.complete')
  async overrideStatus(
    @Param('leadId') leadId: string,
    @Headers('x-admin-session-account-id') accountId: string | undefined,
    @Headers('x-admin-session-role-code') roleCode: string | undefined,
    @Body() body: OverrideApplicationLeadStatusRequestDto,
  ): Promise<ApiResponseDto<AdminApplicationLeadDetailDto>> {
    return ok(await this.applicationService.overrideStatus({ accountId, roleCode }, leadId, body));
  }
}
