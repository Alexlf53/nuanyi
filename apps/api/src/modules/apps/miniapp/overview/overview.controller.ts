import { Controller, Get, Inject, Req } from '@nestjs/common';
import { MiniappOverviewSummaryDto } from '@nuanyi/shared-kernel';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { MiniappOverviewApplicationService } from './overview.application-service';
import { RequestContext } from '../../../foundation/auth/request-context';
import { MiniappSessionService } from '../../../foundation/auth/miniapp-session.service';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';

@Controller('miniapp/overview')
export class MiniappOverviewController {
  constructor(
    @Inject(MiniappOverviewApplicationService)
    private readonly applicationService: MiniappOverviewApplicationService,
    @Inject(MiniappSessionService) private readonly miniappSessionService: MiniappSessionService,
  ) {}

  @Get()
  @RequireRoutePermission('miniapp.overview.read')
  overview(
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<MiniappOverviewSummaryDto>> {
    return this.applicationService.getOverview({ userId: this.miniappSessionService.fromRequestContext(request.requestContext).userId }).then(ok);
  }
}
