import { Controller, Get, Headers, Inject } from '@nestjs/common';
import { MiniappOverviewSummaryDto } from '@nuanyi/shared-kernel';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { MiniappOverviewApplicationService } from './overview.application-service';

@Controller('miniapp/overview')
export class MiniappOverviewController {
  constructor(
    @Inject(MiniappOverviewApplicationService)
    private readonly applicationService: MiniappOverviewApplicationService,
  ) {}

  @Get()
  overview(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
  ): ApiResponseDto<MiniappOverviewSummaryDto> {
    return ok(this.applicationService.getOverview({ userId }));
  }
}
