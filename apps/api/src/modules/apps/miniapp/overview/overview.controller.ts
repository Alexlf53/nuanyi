import { Controller, Get, Inject, Req } from '@nestjs/common';
import { MiniappOverviewSummaryDto } from '@nuanyi/shared-kernel';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { MiniappOverviewApplicationService } from './overview.application-service';
import { RequestContext } from '../../../foundation/auth/request-context';

@Controller('miniapp/overview')
export class MiniappOverviewController {
  constructor(
    @Inject(MiniappOverviewApplicationService)
    private readonly applicationService: MiniappOverviewApplicationService,
  ) {}

  @Get()
  overview(
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<MiniappOverviewSummaryDto>> {
    return this.applicationService.getOverview({ userId: request.requestContext.actor.userId }).then(ok);
  }
}
