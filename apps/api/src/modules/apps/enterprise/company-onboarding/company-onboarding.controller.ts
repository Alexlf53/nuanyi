import { Body, Controller, Get, Headers, Inject, Post, Put } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { EnterpriseCompanyOnboardingApplicationService } from './company-onboarding.application-service';
import {
  EnterpriseCompanyOnboardingDto,
  EnterpriseCompanyProfileDto,
  PrepareEnterpriseCompanyFileUploadRequestDto,
  PrepareEnterpriseCompanyFileUploadResultDto,
  SaveEnterpriseCompanyProfileRequestDto,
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
  async getCurrent(
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined
  ): Promise<ApiResponseDto<EnterpriseCompanyOnboardingDto>> {
    return ok(await this.applicationService.getCurrent({ companyId, accountId }));
  }

  @Get('company/onboarding')
  async getCurrentCompanyOnboarding(
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined
  ): Promise<ApiResponseDto<EnterpriseCompanyOnboardingDto>> {
    return ok(await this.applicationService.getCurrent({ companyId, accountId }));
  }

  @Get('company/profile')
  async getCompanyProfile(
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined
  ): Promise<ApiResponseDto<EnterpriseCompanyProfileDto>> {
    return ok(await this.applicationService.getCompanyProfile({ companyId, accountId }));
  }

  @Put('company/profile')
  async saveCompanyProfile(
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Body() body: SaveEnterpriseCompanyProfileRequestDto
  ): Promise<ApiResponseDto<EnterpriseCompanyProfileDto>> {
    return ok(await this.applicationService.saveCompanyProfile({ companyId, accountId }, body));
  }

  @Post('company/files/logo/prepare')
  prepareLogoUpload(
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Body() body: PrepareEnterpriseCompanyFileUploadRequestDto,
  ): ApiResponseDto<PrepareEnterpriseCompanyFileUploadResultDto> {
    return ok(this.applicationService.prepareLogoUpload({ companyId, accountId }, body));
  }

  @Post('company/files/license/prepare')
  prepareLicenseUpload(
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Body() body: PrepareEnterpriseCompanyFileUploadRequestDto,
  ): ApiResponseDto<PrepareEnterpriseCompanyFileUploadResultDto> {
    return ok(this.applicationService.prepareLicenseUpload({ companyId, accountId }, body));
  }
}
