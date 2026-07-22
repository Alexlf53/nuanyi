import { Controller, Get, Inject, Req } from '@nestjs/common';
import { AdminWorkbenchSummaryDto } from '@nuanyi/shared-kernel';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { AdminWorkbenchApplicationService } from './workbench.application-service';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { RequestContext } from '../../../foundation/auth/request-context';
import { AdminSessionService } from '../../../foundation/auth/admin-session.service';

@Controller('admin/workbench')
export class AdminWorkbenchController {
  constructor(
    @Inject(AdminWorkbenchApplicationService)
    private readonly applicationService: AdminWorkbenchApplicationService,
    @Inject(AdminSessionService) private readonly adminSessionService: AdminSessionService,
  ) {}

  @Get('summary')
  @RequireRoutePermission('admin.dashboard.read')
  async summary(
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<AdminWorkbenchSummaryDto>> {
    const session = this.adminSessionService.fromRequestContext(request.requestContext);
    return ok(await this.applicationService.getSummary({ accountId: session.accountId }));
  }
}
