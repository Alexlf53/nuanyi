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
  assign(
    @Param('leadId') leadId: string,
    @Headers('x-admin-session-account-id') accountId: string | undefined,
    @Headers('x-admin-session-role-code') roleCode: string | undefined,
    @Body() body: AssignApplicationLeadRequestDto,
  ): ApiResponseDto<AdminApplicationLeadDetailDto> {
    return ok(this.applicationService.assign({ accountId, roleCode }, leadId, body));
  }

  @Post(':leadId/follow-records')
  follow(
    @Param('leadId') leadId: string,
    @Headers('x-admin-session-account-id') accountId: string | undefined,
    @Headers('x-admin-session-role-code') roleCode: string | undefined,
    @Body() body: FollowApplicationLeadRequestDto,
  ): ApiResponseDto<AdminApplicationLeadDetailDto> {
    return ok(this.applicationService.follow({ accountId, roleCode }, leadId, body));
  }

  @Post(':leadId/complete')
  complete(
    @Param('leadId') leadId: string,
    @Headers('x-admin-session-account-id') accountId: string | undefined,
    @Headers('x-admin-session-role-code') roleCode: string | undefined,
    @Body() body: CompleteApplicationLeadRequestDto,
  ): ApiResponseDto<AdminApplicationLeadDetailDto> {
    return ok(this.applicationService.complete({ accountId, roleCode }, leadId, body));
  }
}
