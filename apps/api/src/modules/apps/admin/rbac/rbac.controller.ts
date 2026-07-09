import { Body, Controller, Get, Headers, Param, Put } from '@nestjs/common';
import { ok } from '../../../../common/dto/api-response.dto';
import { AdminRbacApplicationService } from './rbac.application-service';
import type { AdminRoleSaveDto } from './rbac.dto';

@Controller('admin/settings/roles')
export class AdminRbacController {
  constructor(private readonly applicationService: AdminRbacApplicationService) {}

  @Get()
  list() {
    return ok(this.applicationService.listRoles());
  }

  @Get(':roleId')
  get(@Param('roleId') roleId: string) {
    return ok(this.applicationService.getRole(roleId));
  }

  @Put(':roleId')
  async save(
    @Param('roleId') roleId: string,
    @Headers('x-admin-session-account-id') accountId: string | undefined,
    @Body() body: AdminRoleSaveDto,
  ) {
    return ok(await this.applicationService.saveRole(roleId, body.permissionCodes ?? [], { accountId }));
  }
}
