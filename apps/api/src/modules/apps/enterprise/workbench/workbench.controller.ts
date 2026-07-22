import { Controller, Get, Inject, Req } from '@nestjs/common';
import { EnterpriseWorkbenchSummaryDto } from '@nuanyi/shared-kernel';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { EnterpriseWorkbenchApplicationService } from './workbench.application-service';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { RequestContext } from '../../../foundation/auth/request-context';
import { EnterpriseSessionService } from '../../../foundation/auth/enterprise-session.service';

@Controller('enterprise/workbench')
export class EnterpriseWorkbenchController {
  constructor(
    @Inject(EnterpriseWorkbenchApplicationService)
    private readonly applicationService: EnterpriseWorkbenchApplicationService,
    @Inject(EnterpriseSessionService) private readonly enterpriseSessionService: EnterpriseSessionService,
  ) {}

  @Get('summary')
  @RequireRoutePermission('enterprise.dashboard.read')
  async summary(
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<EnterpriseWorkbenchSummaryDto>> {
    const session = this.enterpriseSessionService.fromRequestContext(request.requestContext);
    return ok(await this.applicationService.getSummary({ companyId: session.companyId, accountId: session.accountId ?? undefined }));
  }
}
