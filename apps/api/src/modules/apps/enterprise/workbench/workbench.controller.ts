import { Controller, Get, Headers, Inject } from '@nestjs/common';
import { EnterpriseWorkbenchSummaryDto } from '@nuanyi/shared-kernel';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { EnterpriseWorkbenchApplicationService } from './workbench.application-service';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';

@Controller('enterprise/workbench')
export class EnterpriseWorkbenchController {
  constructor(
    @Inject(EnterpriseWorkbenchApplicationService)
    private readonly applicationService: EnterpriseWorkbenchApplicationService,
  ) {}

  @Get('summary')
  @RequireRoutePermission('enterprise.dashboard.read')
  async summary(
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
  ): Promise<ApiResponseDto<EnterpriseWorkbenchSummaryDto>> {
    return ok(await this.applicationService.getSummary({ companyId, accountId }));
  }
}
