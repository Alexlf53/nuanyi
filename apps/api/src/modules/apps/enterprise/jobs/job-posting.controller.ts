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
  saveDraft(
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Headers('x-enterprise-session-company-name') companyName: string | undefined,
    @Headers('x-enterprise-session-company-auth-status') companyAuthStatus: string | undefined,
    @Body() body: SaveEnterpriseJobDraftRequestDto,
  ): ApiResponseDto<EnterpriseJobPostingDto> {
    return ok(this.applicationService.saveDraft({ companyId, accountId, companyName, companyAuthStatus }, body));
  }

  @Post(':jobId/submit')
  submit(
    @Param('jobId') jobId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
  ): ApiResponseDto<EnterpriseJobPostingDto> {
    return ok(this.applicationService.submit(jobId, { companyId, accountId }));
  }

  @Get()
  list(
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Query() query: { page?: string; pageSize?: string; status?: string },
  ): ApiResponseDto<PageResponseDto<EnterpriseJobPostingDto>> {
    return ok(this.applicationService.list({ companyId, accountId }, query));
  }

  @Get(':jobId')
  get(
    @Param('jobId') jobId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
  ): ApiResponseDto<EnterpriseJobPostingDto> {
    return ok(this.applicationService.get(jobId, { companyId, accountId }));
  }

  @Post(':jobId/publish')
  publish(
    @Param('jobId') jobId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
  ): ApiResponseDto<EnterpriseJobPostingDto> {
    return ok(this.applicationService.publish(jobId, { companyId, accountId }));
  }

  @Post(':jobId/offline')
  offline(
    @Param('jobId') jobId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
  ): ApiResponseDto<EnterpriseJobPostingDto> {
    return ok(this.applicationService.offline(jobId, { companyId, accountId }));
  }

  @Delete(':jobId')
  delete(
    @Param('jobId') jobId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
  ): ApiResponseDto<{ deleted: true }> {
    this.applicationService.delete(jobId, { companyId, accountId });

    return ok({ deleted: true });
  }
}
