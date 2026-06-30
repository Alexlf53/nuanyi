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
  list(
    @Query() query: { auditType?: string; type?: string; status?: string; page?: string; pageSize?: string },
  ): ApiResponseDto<PageResponseDto<AdminJobPostingAuditTaskDto>> {
    return ok(this.applicationService.list(query));
  }

  @Get(':auditTaskId')
  get(@Param('auditTaskId') auditTaskId: string): ApiResponseDto<AdminJobPostingDetailDto> {
    return ok(this.applicationService.get(auditTaskId));
  }

  @Post(':auditTaskId/reviews')
  review(
    @Param('auditTaskId') auditTaskId: string,
    @Headers('x-admin-session-account-id') accountId: string | undefined,
    @Body() body: ReviewAdminJobPostingRequestDto,
  ): ApiResponseDto<AdminJobPostingDetailDto> {
    return ok(this.applicationService.review(auditTaskId, { accountId }, body));
  }

  @Get(':auditTaskId/logs')
  getLogs(
    @Param('auditTaskId') auditTaskId: string,
    @Query() query: { page?: string; pageSize?: string },
  ): ApiResponseDto<AdminJobPostingLogsDto> {
    return ok(this.applicationService.getLogs(auditTaskId, query));
  }
}
