import { Body, Controller, Get, Inject, Param, Post, Query, Req } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { AdminDisabilityCertificationApplicationService } from './disability-certification.application-service';
import {
  AdminDisabilityCertificationAuditActionResultDto,
  BatchApproveAdminDisabilityCertificationAuditRequestDto,
  BatchApproveAdminDisabilityCertificationAuditResponseDto,
  AdminDisabilityCertificationAuditDetailDto,
  AdminDisabilityCertificationAuditListResponseDto,
  AdminDisabilityCertificationAuditLogsDto,
  AdminDisabilityCertificationAuditQueryDto,
  AdminDisabilityCertificationAuditStatusHistoryDto,
  ReviewAdminDisabilityCertificationAuditRequestDto,
} from './disability-certification.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { RequestContext } from '../../../foundation/auth/request-context';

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
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<AdminDisabilityCertificationAuditListResponseDto>> {
    return ok(await this.applicationService.list(query, request.requestContext));
  }

  @Post('batch-approve')
  @RequireRoutePermission('admin.disabilityCertification.review')
  async batchApprove(
    @Body() body: BatchApproveAdminDisabilityCertificationAuditRequestDto,
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<BatchApproveAdminDisabilityCertificationAuditResponseDto>> {
    return ok(await this.applicationService.batchApprove(body, request.requestContext));
  }

  @Get(':auditTaskId')
  @RequireRoutePermission('admin.disabilityCertification.tasks.detail')
  async get(
    @Param('auditTaskId') auditTaskId: string,
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<AdminDisabilityCertificationAuditDetailDto>> {
    return ok(await this.applicationService.get(auditTaskId, request.requestContext));
  }

  @Post(':auditTaskId/reviews')
  @RequireRoutePermission('admin.disabilityCertification.review')
  async review(
    @Param('auditTaskId') auditTaskId: string,
    @Req() request: { requestContext: RequestContext },
    @Body() body: ReviewAdminDisabilityCertificationAuditRequestDto,
  ): Promise<ApiResponseDto<AdminDisabilityCertificationAuditActionResultDto>> {
    return ok(await this.applicationService.review(auditTaskId, request.requestContext, body));
  }

  @Get(':auditTaskId/logs')
  @RequireRoutePermission('admin.disabilityCertification.logs')
  async getLogs(
    @Param('auditTaskId') auditTaskId: string,
    @Query() query: { page?: string; pageSize?: string },
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<AdminDisabilityCertificationAuditLogsDto>> {
    return ok(await this.applicationService.getLogs(auditTaskId, query, request.requestContext));
  }

  @Get(':auditTaskId/status-history')
  @RequireRoutePermission('admin.disabilityCertification.statusHistory')
  async getStatusHistory(
    @Param('auditTaskId') auditTaskId: string,
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<AdminDisabilityCertificationAuditStatusHistoryDto[]>> {
    return ok(await this.applicationService.getStatusHistory(auditTaskId, request.requestContext));
  }
}
