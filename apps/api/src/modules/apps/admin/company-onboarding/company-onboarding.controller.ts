import { Body, Controller, Get, Headers, Inject, Param, Post, Query } from '@nestjs/common';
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
  get(@Param('auditTaskId') auditTaskId: string): ApiResponseDto<AdminAuditTaskDetailDto> {
    return ok(this.applicationService.get(auditTaskId));
  }

  @Get('audit-tasks/:auditTaskId/logs')
  @RequireRoutePermission('admin.companyOnboarding.auditTasks.logs')
  getLogs(
    @Param('auditTaskId') auditTaskId: string,
    @Query() query: { page?: string; pageSize?: string }
  ): ApiResponseDto<AdminAuditTaskLogsDto> {
    return ok(this.applicationService.getLogs(auditTaskId, query));
  }

  @Post('audit-tasks/:auditTaskId/reviews')
  @RequireRoutePermission('admin.companyOnboarding.review')
  async review(
    @Param('auditTaskId') auditTaskId: string,
    @Headers('x-admin-session-account-id') accountId: string | undefined,
    @Body() body: ReviewAuditTaskRequestDto
  ): Promise<ApiResponseDto<AuditReviewResultDto>> {
    return ok(await this.applicationService.review(auditTaskId, { accountId }, body));
  }
}
