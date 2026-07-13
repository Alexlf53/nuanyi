import { Controller, Get, Headers, Inject, Query } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { AdminOperationLogApplicationService } from './operation-log.application-service';
import type { AdminOperationLogListDto } from './operation-log.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';

@Controller('admin/settings/operation-logs')
export class AdminOperationLogController {
  constructor(
    @Inject(AdminOperationLogApplicationService)
    private readonly applicationService: AdminOperationLogApplicationService,
  ) {}

  @Get()
  @RequireRoutePermission('admin.settings.operationLogs.read')
  async list(
    @Headers('x-admin-session-account-id') accountId: string | undefined,
    @Headers('x-admin-session-role-code') roleCode: string | undefined,
    @Query() query: { keyword?: string; module?: string; result?: string; page?: string; pageSize?: string },
  ): Promise<ApiResponseDto<AdminOperationLogListDto>> {
    return ok(await this.applicationService.list({ accountId, roleCode }, query));
  }
}
