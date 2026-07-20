import { Body, Controller, Get, Inject, Param, Put, Query, Req } from '@nestjs/common';

import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { PageResponseDto } from '../../../../common/dto/pagination.dto';
import { SystemConfigReadDto } from '@nuanyi/shared-kernel';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { RequestContext } from '../../../foundation/auth/request-context';
import { AdminSystemConfigApplicationService } from './system-config.application-service';
import {
  AdminSystemConfigListQueryDto,
  parseSystemConfigWriteDto,
} from './system-config.dto';

@Controller('admin/system-configs')
export class AdminSystemConfigController {
  constructor(
    @Inject(AdminSystemConfigApplicationService)
    private readonly service: AdminSystemConfigApplicationService,
  ) {}

  @Get()
  @RequireRoutePermission('admin.settings.systemConfigs.list')
  async list(
    @Req() req: { requestContext: RequestContext },
    @Query() query: AdminSystemConfigListQueryDto,
  ): Promise<ApiResponseDto<PageResponseDto<SystemConfigReadDto>>> {
    return ok(await this.service.list(req.requestContext, query));
  }

  @Put(':key')
  @RequireRoutePermission('admin.settings.systemConfigs.update')
  async update(
    @Req() req: { requestContext: RequestContext },
    @Param('key') key: string,
    @Body() body: unknown,
  ): Promise<ApiResponseDto<SystemConfigReadDto>> {
    return ok(await this.service.update(req.requestContext, parseSystemConfigWriteDto(key, body)));
  }
}
