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
  list(
    @Query() query: AdminDisabilityCertificationAuditQueryDto,
  ): ApiResponseDto<PageResponseDto<AdminDisabilityCertificationAuditListItemDto>> {
    return ok(this.applicationService.list(query));
  }

  @Get(':auditTaskId')
  get(
    @Param('auditTaskId') auditTaskId: string,
  ): ApiResponseDto<AdminDisabilityCertificationAuditDetailDto> {
    return ok(this.applicationService.get(auditTaskId));
  }

  @Post(':auditTaskId/reviews')
  review(
    @Param('auditTaskId') auditTaskId: string,
    @Headers('x-admin-session-account-id') accountId: string | undefined,
    @Body() body: ReviewAdminDisabilityCertificationAuditRequestDto,
  ): ApiResponseDto<AdminDisabilityCertificationAuditActionResultDto> {
    return ok(this.applicationService.review(auditTaskId, { accountId }, body));
  }

  @Get(':auditTaskId/logs')
  getLogs(
    @Param('auditTaskId') auditTaskId: string,
    @Query() query: { page?: string; pageSize?: string },
  ): ApiResponseDto<AdminDisabilityCertificationAuditLogsDto> {
    return ok(this.applicationService.getLogs(auditTaskId, query));
  }

  @Get(':auditTaskId/status-history')
  getStatusHistory(
    @Param('auditTaskId') auditTaskId: string,
  ): ApiResponseDto<AdminDisabilityCertificationAuditStatusHistoryDto[]> {
    return ok(this.applicationService.getStatusHistory(auditTaskId));
  }
}
