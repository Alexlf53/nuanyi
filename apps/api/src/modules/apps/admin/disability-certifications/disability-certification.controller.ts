import { Body, Controller, Get, Headers, Inject, Param, Post, Query } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { AdminDisabilityCertificationApplicationService } from './disability-certification.application-service';
import {
  AdminDisabilityCertificationAuditActionResultDto,
  AdminDisabilityCertificationAuditDetailDto,
  AdminDisabilityCertificationAuditListResponseDto,
  AdminDisabilityCertificationAuditLogsDto,
  AdminDisabilityCertificationAuditQueryDto,
  AdminDisabilityCertificationAuditStatusHistoryDto,
  ReviewAdminDisabilityCertificationAuditRequestDto,
} from './disability-certification.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';

@Controller('admin/disability-certification-audit-tasks')
export class AdminDisabilityCertificationController {
  constructor(
    @Inject(AdminDisabilityCertificationApplicationService)
    private readonly applicationService: AdminDisabilityCertificationApplicationService,
  ) {}

  @Get()
  @RequireRoutePermission('admin.disabilityCertification.tasks.list')
  async list(
    @Query() query: AdminDisabilityCertificationAuditQueryDto,
    @Headers('x-admin-session-account-id') accountId: string | undefined,
    @Headers('x-admin-session-role-code') roleCode: string | undefined,
    @Headers('authorization') authorization: string | undefined,
    @Headers('cookie') cookie: string | undefined,
  ): Promise<ApiResponseDto<AdminDisabilityCertificationAuditListResponseDto>> {
    return ok(await this.applicationService.list(query, { accountId, roleCode, authorization, cookie }));
  }

  @Get(':auditTaskId')
  @RequireRoutePermission('admin.disabilityCertification.tasks.detail')
  async get(
    @Param('auditTaskId') auditTaskId: string,
    @Headers('x-admin-session-account-id') accountId: string | undefined,
    @Headers('x-admin-session-role-code') roleCode: string | undefined,
    @Headers('authorization') authorization: string | undefined,
    @Headers('cookie') cookie: string | undefined,
  ): Promise<ApiResponseDto<AdminDisabilityCertificationAuditDetailDto>> {
    return ok(await this.applicationService.get(auditTaskId, { accountId, roleCode, authorization, cookie }));
  }

  @Post(':auditTaskId/reviews')
  @RequireRoutePermission('admin.disabilityCertification.review')
  async review(
    @Param('auditTaskId') auditTaskId: string,
    @Headers('x-admin-session-account-id') accountId: string | undefined,
    @Headers('authorization') authorization: string | undefined,
    @Headers('cookie') cookie: string | undefined,
    @Body() body: ReviewAdminDisabilityCertificationAuditRequestDto,
  ): Promise<ApiResponseDto<AdminDisabilityCertificationAuditActionResultDto>> {
    return ok(await this.applicationService.review(auditTaskId, { accountId, authorization, cookie }, body));
  }

  @Get(':auditTaskId/logs')
  @RequireRoutePermission('admin.disabilityCertification.logs')
  async getLogs(
    @Param('auditTaskId') auditTaskId: string,
    @Query() query: { page?: string; pageSize?: string },
    @Headers('x-admin-session-account-id') accountId: string | undefined,
    @Headers('x-admin-session-role-code') roleCode: string | undefined,
    @Headers('authorization') authorization: string | undefined,
    @Headers('cookie') cookie: string | undefined,
  ): Promise<ApiResponseDto<AdminDisabilityCertificationAuditLogsDto>> {
    return ok(await this.applicationService.getLogs(auditTaskId, query, { accountId, roleCode, authorization, cookie }));
  }

  @Get(':auditTaskId/status-history')
  @RequireRoutePermission('admin.disabilityCertification.statusHistory')
  async getStatusHistory(
    @Param('auditTaskId') auditTaskId: string,
    @Headers('x-admin-session-account-id') accountId: string | undefined,
    @Headers('x-admin-session-role-code') roleCode: string | undefined,
    @Headers('authorization') authorization: string | undefined,
    @Headers('cookie') cookie: string | undefined,
  ): Promise<ApiResponseDto<AdminDisabilityCertificationAuditStatusHistoryDto[]>> {
    return ok(await this.applicationService.getStatusHistory(auditTaskId, { accountId, roleCode, authorization, cookie }));
  }
}
