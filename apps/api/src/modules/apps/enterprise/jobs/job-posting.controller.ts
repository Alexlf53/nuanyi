import { Body, Controller, Delete, Get, Headers, Inject, Param, Post, Query } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { PageResponseDto } from '../../../../common/dto/pagination.dto';
import { EnterpriseJobPostingApplicationService } from './job-posting.application-service';
import { EnterpriseJobPostingDto, SaveEnterpriseJobDraftRequestDto } from './job-posting.dto';

@Controller('enterprise/jobs')
export class EnterpriseJobPostingController {
  constructor(
    @Inject(EnterpriseJobPostingApplicationService)
    private readonly applicationService: EnterpriseJobPostingApplicationService,
  ) {}

  @Post('drafts')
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
  async submit(
    @Param('jobId') jobId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
  ): Promise<ApiResponseDto<EnterpriseJobPostingDto>> {
    return ok(await this.applicationService.submit(jobId, { companyId, accountId }));
  }

  @Get()
  async list(
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Query() query: { page?: string; pageSize?: string; status?: string },
  ): Promise<ApiResponseDto<PageResponseDto<EnterpriseJobPostingDto>>> {
    return ok(await this.applicationService.list({ companyId, accountId }, query));
  }

  @Get(':jobId')
  async get(
    @Param('jobId') jobId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
  ): Promise<ApiResponseDto<EnterpriseJobPostingDto>> {
    return ok(await this.applicationService.get(jobId, { companyId, accountId }));
  }

  @Post(':jobId/publish')
  async publish(
    @Param('jobId') jobId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
  ): Promise<ApiResponseDto<EnterpriseJobPostingDto>> {
    return ok(await this.applicationService.publish(jobId, { companyId, accountId }));
  }

  @Post(':jobId/offline')
  async offline(
    @Param('jobId') jobId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
  ): Promise<ApiResponseDto<EnterpriseJobPostingDto>> {
    return ok(await this.applicationService.offline(jobId, { companyId, accountId }));
  }

  @Delete(':jobId')
  async delete(
    @Param('jobId') jobId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
  ): Promise<ApiResponseDto<{ deleted: true }>> {
    await this.applicationService.delete(jobId, { companyId, accountId });

    return ok({ deleted: true });
  }
}
