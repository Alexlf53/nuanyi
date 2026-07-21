import { Body, Controller, Get, Inject, Patch, Req } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { CompanyProfileContentDto, UpdateCompanyProfileContentRequestDto } from '@nuanyi/shared-kernel';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { RequestContext } from '../../../foundation/auth/request-context';
import { EnterpriseCompanyProfileContentApplicationService } from './company-profile-content.application-service';

@Controller('enterprise/company/profile/content')
export class EnterpriseCompanyProfileContentController {
  constructor(@Inject(EnterpriseCompanyProfileContentApplicationService) private readonly service: EnterpriseCompanyProfileContentApplicationService) {}
  @Get() @RequireRoutePermission('enterprise.companyProfile.read')
  get(@Req() request: { requestContext: RequestContext }): Promise<ApiResponseDto<CompanyProfileContentDto>> { return this.service.get(request.requestContext).then(ok); }
  @Patch() @RequireRoutePermission('enterprise.companyProfile.update')
  update(@Req() request: { requestContext: RequestContext }, @Body() body: UpdateCompanyProfileContentRequestDto): Promise<ApiResponseDto<CompanyProfileContentDto>> { return this.service.update(request.requestContext, body).then(ok); }
}
