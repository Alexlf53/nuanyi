import { Body, Controller, Get, Headers, Inject, Param, Put } from '@nestjs/common';
import { ok } from '../../../../common/dto/api-response.dto';
import { EnterpriseRbacApplicationService } from './rbac.application-service';
import type { EnterpriseRoleSaveDto } from './rbac.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';

@Controller('enterprise')
export class EnterpriseRbacController {
  constructor(
    @Inject(EnterpriseRbacApplicationService)
    private readonly applicationService: EnterpriseRbacApplicationService,
  ) {}

  @Get('accounts')
  listAccounts() {
    return ok(this.applicationService.listAccounts());
  }

  @Get('roles')
  async listRoles() {
    return ok(await this.applicationService.listRoles());
  }

  @Put('roles/:roleId')
  @RequireRoutePermission('enterprise.accountSettings.manage')
  async saveRole(
    @Param('roleId') roleId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Body() body: EnterpriseRoleSaveDto,
  ) {
    return ok(await this.applicationService.saveRole(roleId, body.permissionCodes ?? [], { companyId, accountId }));
  }
}
