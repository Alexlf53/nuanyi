import { Body, Controller, Delete, Get, Headers, Inject, Param, Post, Query } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { PageResponseDto } from '../../../../common/dto/pagination.dto';
import { EnterpriseJobPostingApplicationService } from './job-posting.application-service';
import { EnterpriseJobPostingDto, SaveEnterpriseJobDraftRequestDto } from './job-posting.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';

@Controller('enterprise/jobs')
export class EnterpriseJobPostingController {
  constructor(
    @Inject(EnterpriseJobPostingApplicationService)
    private readonly applicationService: EnterpriseJobPostingApplicationService,
  ) {}

  @Post('drafts')
  @RequireRoutePermission('enterprise.jobs.saveDraft')
  async saveDraft(
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Headers('x-enterprise-session-company-name') companyName: string | undefined,
    @Headers('x-enterprise-session-company-auth-status') companyAuthStatus: string | undefined,
    @Body() body: SaveEnterpriseJobDraftRequestDto,
  ): Promise<ApiResponseDto<EnterpriseJobPostingDto>> {
    return ok(await this.applicationService.saveDraft({ companyId, accountId, companyName, companyAuthStatus }, body));
  }

  @Post(':jobId/submit')
  @RequireRoutePermission('enterprise.jobs.submit')
  async submit(
    @Param('jobId') jobId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
  ): Promise<ApiResponseDto<EnterpriseJobPostingDto>> {
    return ok(await this.applicationService.submit(jobId, { companyId, accountId }));
  }

  @Get()
  @RequireRoutePermission('enterprise.jobs.list')
  async list(
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Query() query: { page?: string; pageSize?: string; status?: string },
  ): Promise<ApiResponseDto<PageResponseDto<EnterpriseJobPostingDto>>> {
    return ok(await this.applicationService.list({ companyId, accountId }, query));
  }

  @Get(':jobId')
  @RequireRoutePermission('enterprise.jobs.detail')
  async get(
    @Param('jobId') jobId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
  ): Promise<ApiResponseDto<EnterpriseJobPostingDto>> {
    return ok(await this.applicationService.get(jobId, { companyId, accountId }));
  }

  @Post(':jobId/publish')
  @RequireRoutePermission('enterprise.jobs.publish')
  async publish(
    @Param('jobId') jobId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
  ): Promise<ApiResponseDto<EnterpriseJobPostingDto>> {
    return ok(await this.applicationService.publish(jobId, { companyId, accountId }));
  }

  @Post(':jobId/offline')
  @RequireRoutePermission('enterprise.jobs.offline')
  async offline(
    @Param('jobId') jobId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
  ): Promise<ApiResponseDto<EnterpriseJobPostingDto>> {
    return ok(await this.applicationService.offline(jobId, { companyId, accountId }));
  }

  @Delete(':jobId')
  @RequireRoutePermission('enterprise.jobs.delete')
  async delete(
    @Param('jobId') jobId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
  ): Promise<ApiResponseDto<{ deleted: true }>> {
    await this.applicationService.delete(jobId, { companyId, accountId });

    return ok({ deleted: true });
  }
}
