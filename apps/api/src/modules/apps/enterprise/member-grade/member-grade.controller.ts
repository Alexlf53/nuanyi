import { Controller, Get, Headers, Inject } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { EnterpriseMemberGradeApplicationService } from './member-grade.application-service';

@Controller('enterprise/member-grade')
export class EnterpriseMemberGradeController {
  constructor(@Inject(EnterpriseMemberGradeApplicationService) private readonly applicationService: EnterpriseMemberGradeApplicationService) {}

  @Get()
  @RequireRoutePermission('enterprise.companyProfile.read')
  async getCurrent(
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
  ): Promise<ApiResponseDto<{ code: string; name: string }>> {
    return ok(await this.applicationService.getCurrent({ companyId, accountId }));
  }
}
