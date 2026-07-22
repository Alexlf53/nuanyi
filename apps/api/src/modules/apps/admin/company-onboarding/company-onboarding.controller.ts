import { Body, Controller, Get, Inject, Param, Post, Query, Req } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { AdminCompanyOnboardingApplicationService } from './company-onboarding.application-service';
import {
  AdminAuditTaskDetailDto,
  AdminAuditTaskListItemDto,
  AdminAuditTaskLogsDto,
  AdminCompanyOnboardingListQueryDto,
  AdminCompanyOnboardingListResponseDto,
  AuditReviewResultDto,
  ReviewAuditTaskRequestDto
} from './company-onboarding.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { RequestContext } from '../../../foundation/auth/request-context';

@Controller('admin')
export class AdminCompanyOnboardingController {
  constructor(
    @Inject(AdminCompanyOnboardingApplicationService)
    private readonly applicationService: AdminCompanyOnboardingApplicationService
  ) {}

  @Get('audit-tasks')
  @RequireRoutePermission('admin.companyOnboarding.auditTasks.list')
  async list(
    @Query() query: AdminCompanyOnboardingListQueryDto & { auditType?: string; type?: string },
  ): Promise<ApiResponseDto<AdminCompanyOnboardingListResponseDto>> {
    return ok(await this.applicationService.list(query));
  }

  @Get('audit-tasks/:auditTaskId')
  @RequireRoutePermission('admin.companyOnboarding.auditTasks.detail')
  async get(@Param('auditTaskId') auditTaskId: string): Promise<ApiResponseDto<AdminAuditTaskDetailDto>> {
    return ok(await this.applicationService.get(auditTaskId));
  }

  @Get('audit-tasks/:auditTaskId/logs')
  @RequireRoutePermission('admin.companyOnboarding.auditTasks.logs')
  async getLogs(
    @Param('auditTaskId') auditTaskId: string,
    @Query() query: { page?: string; pageSize?: string }
  ): Promise<ApiResponseDto<AdminAuditTaskLogsDto>> {
    return ok(await this.applicationService.getLogs(auditTaskId, query));
  }

  @Post('audit-tasks/:auditTaskId/reviews')
  @RequireRoutePermission('admin.companyOnboarding.review')
  async review(
    @Param('auditTaskId') auditTaskId: string,
    @Req() request: { requestContext: RequestContext },
    @Body() body: ReviewAuditTaskRequestDto
  ): Promise<ApiResponseDto<AuditReviewResultDto>> {
    return ok(await this.applicationService.review(auditTaskId, request.requestContext, body));
  }
}
