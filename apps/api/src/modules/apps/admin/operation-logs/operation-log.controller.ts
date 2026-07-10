import { Controller, Get, Headers, Inject } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { AdminOperationLogApplicationService } from './operation-log.application-service';
import type { AdminOperationLogListDto } from './operation-log.dto';

@Controller('admin/settings/operation-logs')
export class AdminOperationLogController {
  constructor(
    @Inject(AdminOperationLogApplicationService)
    private readonly applicationService: AdminOperationLogApplicationService,
  ) {}

  @Get()
  async list(
    @Headers('x-admin-session-account-id') accountId: string | undefined,
    @Headers('x-admin-session-role-code') roleCode: string | undefined,
  ): Promise<ApiResponseDto<AdminOperationLogListDto>> {
    return ok(await this.applicationService.list({ accountId, roleCode }));
  }
}
