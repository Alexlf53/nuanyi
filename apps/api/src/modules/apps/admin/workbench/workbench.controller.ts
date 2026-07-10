import { Controller, Get, Headers, Inject } from '@nestjs/common';
import { AdminWorkbenchSummaryDto } from '@nuanyi/shared-kernel';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { AdminWorkbenchApplicationService } from './workbench.application-service';

@Controller('admin/workbench')
export class AdminWorkbenchController {
  constructor(
    @Inject(AdminWorkbenchApplicationService)
    private readonly applicationService: AdminWorkbenchApplicationService,
  ) {}

  @Get('summary')
  async summary(
    @Headers('x-admin-session-account-id') accountId: string | undefined,
  ): Promise<ApiResponseDto<AdminWorkbenchSummaryDto>> {
    return ok(await this.applicationService.getSummary({ accountId }));
  }
}
