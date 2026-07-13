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
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';

@Controller('enterprise')
export class EnterpriseCompanyOnboardingController {
  constructor(
    @Inject(EnterpriseCompanyOnboardingApplicationService)
    private readonly applicationService: EnterpriseCompanyOnboardingApplicationService
  ) {}

  @Post('company-onboarding-submissions')
  @RequireRoutePermission('enterprise.companyOnboarding.submit')
  async submit(
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Body() body: SubmitCompanyOnboardingRequestDto
  ): Promise<ApiResponseDto<EnterpriseCompanyOnboardingDto>> {
    return ok(await this.applicationService.submit({ companyId, accountId }, body));
  }

  @Put('company/onboarding')
  @RequireRoutePermission('enterprise.companyOnboarding.submit')
  async upsertCompanyOnboarding(
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Body() body: SubmitCompanyOnboardingRequestDto
  ): Promise<ApiResponseDto<EnterpriseCompanyOnboardingDto>> {
    return ok(await this.applicationService.submit({ companyId, accountId }, body));
  }

  @Get('company-onboarding')
  @RequireRoutePermission('enterprise.companyOnboarding.current')
  async getCurrent(
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined
  ): Promise<ApiResponseDto<EnterpriseCompanyOnboardingDto>> {
    return ok(await this.applicationService.getCurrent({ companyId, accountId }));
  }

  @Get('company/onboarding')
  @RequireRoutePermission('enterprise.companyOnboarding.current')
  async getCurrentCompanyOnboarding(
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined
  ): Promise<ApiResponseDto<EnterpriseCompanyOnboardingDto>> {
    return ok(await this.applicationService.getCurrent({ companyId, accountId }));
  }

  @Get('company/profile')
  @RequireRoutePermission('enterprise.companyProfile.read')
  async getCompanyProfile(
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined
  ): Promise<ApiResponseDto<EnterpriseCompanyProfileDto>> {
    return ok(await this.applicationService.getCompanyProfile({ companyId, accountId }));
  }

  @Put('company/profile')
  @RequireRoutePermission('enterprise.companyProfile.update')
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
