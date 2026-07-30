import { Body, Controller, Get, Inject, Post, Put, Req } from '@nestjs/common';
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
import { AllowUnverifiedEnterprise, RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { RequestContext } from '../../../foundation/auth/request-context';

@Controller('enterprise')
@AllowUnverifiedEnterprise()
export class EnterpriseCompanyOnboardingController {
  constructor(
    @Inject(EnterpriseCompanyOnboardingApplicationService)
    private readonly applicationService: EnterpriseCompanyOnboardingApplicationService
  ) {}

  @Post('company-onboarding-submissions')
  @RequireRoutePermission('enterprise.companyOnboarding.submit')
  async submit(
    @Req() request: { requestContext: RequestContext },
    @Body() body: SubmitCompanyOnboardingRequestDto
  ): Promise<ApiResponseDto<EnterpriseCompanyOnboardingDto>> {
    return ok(await this.applicationService.submit(request.requestContext, body));
  }

  @Put('company/onboarding')
  @RequireRoutePermission('enterprise.companyOnboarding.submit')
  async upsertCompanyOnboarding(
    @Req() request: { requestContext: RequestContext },
    @Body() body: SubmitCompanyOnboardingRequestDto
  ): Promise<ApiResponseDto<EnterpriseCompanyOnboardingDto>> {
    return ok(await this.applicationService.submit(request.requestContext, body));
  }

  @Get('company-onboarding')
  @RequireRoutePermission('enterprise.companyOnboarding.current')
  async getCurrent(
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<EnterpriseCompanyOnboardingDto>> {
    return ok(await this.applicationService.getCurrent(request.requestContext));
  }

  @Get('company/onboarding')
  @RequireRoutePermission('enterprise.companyOnboarding.current')
  async getCurrentCompanyOnboarding(
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<EnterpriseCompanyOnboardingDto>> {
    return ok(await this.applicationService.getCurrent(request.requestContext));
  }

  @Get('company/profile')
  @RequireRoutePermission('enterprise.companyProfile.read')
  async getCompanyProfile(
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<EnterpriseCompanyProfileDto | null>> {
    return ok(await this.applicationService.getCompanyProfile(request.requestContext));
  }

  @Put('company/profile')
  @RequireRoutePermission('enterprise.companyProfile.update')
  async saveCompanyProfile(
    @Req() request: { requestContext: RequestContext },
    @Body() body: SaveEnterpriseCompanyProfileRequestDto
  ): Promise<ApiResponseDto<EnterpriseCompanyProfileDto>> {
    return ok(await this.applicationService.saveCompanyProfile(request.requestContext, body));
  }

  @Post('company/files/logo/prepare')
  @RequireRoutePermission('enterprise.companyProfile.update')
  async prepareLogoUpload(
    @Req() request: { requestContext: RequestContext },
    @Body() body: PrepareEnterpriseCompanyFileUploadRequestDto,
  ): Promise<ApiResponseDto<PrepareEnterpriseCompanyFileUploadResultDto>> {
    return ok(await this.applicationService.prepareLogoUpload(request.requestContext, body));
  }

  @Post('company/files/license/prepare')
  @RequireRoutePermission('enterprise.companyProfile.update')
  async prepareLicenseUpload(
    @Req() request: { requestContext: RequestContext },
    @Body() body: PrepareEnterpriseCompanyFileUploadRequestDto,
  ): Promise<ApiResponseDto<PrepareEnterpriseCompanyFileUploadResultDto>> {
    return ok(await this.applicationService.prepareLicenseUpload(request.requestContext, body));
  }
}
