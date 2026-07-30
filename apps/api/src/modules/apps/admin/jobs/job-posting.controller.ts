import { Body, Controller, Get, Inject, Param, Post, Query, Req } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { AdminJobPostingApplicationService } from './job-posting.application-service';
import {
  BatchApproveAdminJobPostingAuditRequestDto,
  BatchApproveAdminJobPostingAuditResponseDto,
  AdminJobPostingAuditTaskListDto,
  AdminJobPostingDetailDto,
  AdminJobPostingLogsDto,
  ReviewAdminJobPostingRequestDto,
} from './job-posting.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { RequestContext } from '../../../foundation/auth/request-context';

@Controller('admin/job-posting-audit-tasks')
export class AdminJobPostingController {
  constructor(
    @Inject(AdminJobPostingApplicationService)
    private readonly applicationService: AdminJobPostingApplicationService,
  ) {}

  @Get()
  @RequireRoutePermission('admin.jobPostingAudit.tasks.list')
  async list(
    @Query() query: { auditType?: string; type?: string; status?: string; keyword?: string; page?: string; pageSize?: string },
  ): Promise<ApiResponseDto<AdminJobPostingAuditTaskListDto>> {
    return ok(await this.applicationService.list(query));
  }

  @Post('batch-approve')
  @RequireRoutePermission('admin.jobPostingAudit.review')
  async batchApprove(
    @Body() body: BatchApproveAdminJobPostingAuditRequestDto,
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<BatchApproveAdminJobPostingAuditResponseDto>> {
    return ok(await this.applicationService.batchApprove(body, request.requestContext));
  }

  @Get(':auditTaskId')
  @RequireRoutePermission('admin.jobPostingAudit.tasks.detail')
  async get(@Param('auditTaskId') auditTaskId: string): Promise<ApiResponseDto<AdminJobPostingDetailDto>> {
    return ok(await this.applicationService.get(auditTaskId));
  }

  @Post(':auditTaskId/reviews')
  @RequireRoutePermission('admin.jobPostingAudit.review')
  async review(
    @Param('auditTaskId') auditTaskId: string,
    @Req() request: { requestContext: RequestContext },
    @Body() body: ReviewAdminJobPostingRequestDto,
  ): Promise<ApiResponseDto<AdminJobPostingDetailDto>> {
    return ok(await this.applicationService.review(auditTaskId, request.requestContext, body));
  }

  @Get(':auditTaskId/logs')
  @RequireRoutePermission('admin.jobPostingAudit.tasks.logs')
  async getLogs(
    @Param('auditTaskId') auditTaskId: string,
    @Query() query: { page?: string; pageSize?: string },
  ): Promise<ApiResponseDto<AdminJobPostingLogsDto>> {
    return ok(await this.applicationService.getLogs(auditTaskId, query));
  }
}
