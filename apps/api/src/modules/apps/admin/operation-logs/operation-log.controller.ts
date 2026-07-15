import { Controller, Get, Inject, Query, Req } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { AdminOperationLogApplicationService } from './operation-log.application-service';
import type { AdminOperationLogListDto } from './operation-log.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { RequestContext } from '../../../foundation/auth/request-context';

@Controller('admin/settings/operation-logs')
export class AdminOperationLogController {
  constructor(
    @Inject(AdminOperationLogApplicationService)
    private readonly applicationService: AdminOperationLogApplicationService,
  ) {}

  @Get()
  @RequireRoutePermission('admin.settings.operationLogs.read')
  async list(
    @Req() request: { requestContext: RequestContext },
    @Query() query: { keyword?: string; module?: string; result?: string; page?: string; pageSize?: string },
  ): Promise<ApiResponseDto<AdminOperationLogListDto>> {
    return ok(await this.applicationService.list(request.requestContext, query));
  }
}
