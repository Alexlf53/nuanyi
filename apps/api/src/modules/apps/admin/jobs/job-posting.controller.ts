import { Body, Controller, Get, Headers, Inject, Param, Post, Query } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { PageResponseDto } from '../../../../common/dto/pagination.dto';
import { AdminJobPostingApplicationService } from './job-posting.application-service';
import {
  AdminJobPostingAuditTaskDto,
  AdminJobPostingDetailDto,
  AdminJobPostingLogsDto,
  ReviewAdminJobPostingRequestDto,
} from './job-posting.dto';

@Controller('admin/job-posting-audit-tasks')
export class AdminJobPostingController {
  constructor(
    @Inject(AdminJobPostingApplicationService)
    private readonly applicationService: AdminJobPostingApplicationService,
  ) {}

  @Get()
  async list(
    @Query() query: { auditType?: string; type?: string; status?: string; page?: string; pageSize?: string },
  ): Promise<ApiResponseDto<PageResponseDto<AdminJobPostingAuditTaskDto>>> {
    return ok(await this.applicationService.list(query));
  }

  @Get(':auditTaskId')
  async get(@Param('auditTaskId') auditTaskId: string): Promise<ApiResponseDto<AdminJobPostingDetailDto>> {
    return ok(await this.applicationService.get(auditTaskId));
  }

  @Post(':auditTaskId/reviews')
  async review(
    @Param('auditTaskId') auditTaskId: string,
    @Headers('x-admin-session-account-id') accountId: string | undefined,
    @Body() body: ReviewAdminJobPostingRequestDto,
  ): Promise<ApiResponseDto<AdminJobPostingDetailDto>> {
    return ok(await this.applicationService.review(auditTaskId, { accountId }, body));
  }

  @Get(':auditTaskId/logs')
  async getLogs(
    @Param('auditTaskId') auditTaskId: string,
    @Query() query: { page?: string; pageSize?: string },
  ): Promise<ApiResponseDto<AdminJobPostingLogsDto>> {
    return ok(await this.applicationService.getLogs(auditTaskId, query));
  }
}
