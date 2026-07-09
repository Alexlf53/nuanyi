import { Body, Controller, Get, Headers, Inject, Post, Put } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { EnterpriseCompanyOnboardingApplicationService } from './company-onboarding.application-service';
import {
  EnterpriseCompanyOnboardingDto,
  SubmitCompanyOnboardingRequestDto
} from './company-onboarding.dto';

@Controller('enterprise')
export class EnterpriseCompanyOnboardingController {
  constructor(
    @Inject(EnterpriseCompanyOnboardingApplicationService)
    private readonly applicationService: EnterpriseCompanyOnboardingApplicationService
  ) {}

  @Post('company-onboarding-submissions')
  async submit(
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Body() body: SubmitCompanyOnboardingRequestDto
  ): Promise<ApiResponseDto<EnterpriseCompanyOnboardingDto>> {
    return ok(await this.applicationService.submit({ companyId, accountId }, body));
  }

  @Put('company/onboarding')
  async upsertCompanyOnboarding(
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Body() body: SubmitCompanyOnboardingRequestDto
  ): Promise<ApiResponseDto<EnterpriseCompanyOnboardingDto>> {
    return ok(await this.applicationService.submit({ companyId, accountId }, body));
  }

  @Get('company-onboarding')
  getCurrent(
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined
  ): ApiResponseDto<EnterpriseCompanyOnboardingDto> {
    return ok(this.applicationService.getCurrent({ companyId, accountId }));
  }

  @Get('company/onboarding')
  getCurrentCompanyOnboarding(
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined
  ): ApiResponseDto<EnterpriseCompanyOnboardingDto> {
    return ok(this.applicationService.getCurrent({ companyId, accountId }));
  }
}
