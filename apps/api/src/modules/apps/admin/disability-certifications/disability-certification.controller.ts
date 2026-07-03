import { Body, Controller, Get, Headers, Inject, Param, Post, Query } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { PageResponseDto } from '../../../../common/dto/pagination.dto';
import { AdminDisabilityCertificationApplicationService } from './disability-certification.application-service';
import {
  AdminDisabilityCertificationAuditActionResultDto,
  AdminDisabilityCertificationAuditDetailDto,
  AdminDisabilityCertificationAuditListItemDto,
  AdminDisabilityCertificationAuditLogsDto,
  AdminDisabilityCertificationAuditQueryDto,
  AdminDisabilityCertificationAuditStatusHistoryDto,
  ReviewAdminDisabilityCertificationAuditRequestDto,
} from './disability-certification.dto';

@Controller('admin/disability-certification-audit-tasks')
export class AdminDisabilityCertificationController {
  constructor(
    @Inject(AdminDisabilityCertificationApplicationService)
    private readonly applicationService: AdminDisabilityCertificationApplicationService,
  ) {}

  @Get()
  async list(
    @Query() query: AdminDisabilityCertificationAuditQueryDto,
  ): Promise<ApiResponseDto<PageResponseDto<AdminDisabilityCertificationAuditListItemDto>>> {
    return ok(await this.applicationService.list(query));
  }

  @Get(':auditTaskId')
  async get(
    @Param('auditTaskId') auditTaskId: string,
  ): Promise<ApiResponseDto<AdminDisabilityCertificationAuditDetailDto>> {
    return ok(await this.applicationService.get(auditTaskId));
  }

  @Post(':auditTaskId/reviews')
  async review(
    @Param('auditTaskId') auditTaskId: string,
    @Headers('x-admin-session-account-id') accountId: string | undefined,
    @Body() body: ReviewAdminDisabilityCertificationAuditRequestDto,
  ): Promise<ApiResponseDto<AdminDisabilityCertificationAuditActionResultDto>> {
    return ok(await this.applicationService.review(auditTaskId, { accountId }, body));
  }

  @Get(':auditTaskId/logs')
  async getLogs(
    @Param('auditTaskId') auditTaskId: string,
    @Query() query: { page?: string; pageSize?: string },
  ): Promise<ApiResponseDto<AdminDisabilityCertificationAuditLogsDto>> {
    return ok(await this.applicationService.getLogs(auditTaskId, query));
  }

  @Get(':auditTaskId/status-history')
  async getStatusHistory(
    @Param('auditTaskId') auditTaskId: string,
  ): Promise<ApiResponseDto<AdminDisabilityCertificationAuditStatusHistoryDto[]>> {
    return ok(await this.applicationService.getStatusHistory(auditTaskId));
  }
}
