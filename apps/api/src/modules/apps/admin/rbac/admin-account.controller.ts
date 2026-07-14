import { Body, Controller, Get, Headers, Inject, Param, Patch, Post, Put } from '@nestjs/common';
import { ok } from '../../../../common/dto/api-response.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { AdminRbacApplicationService } from './rbac.application-service';
import type { AdminAccountCreateDto, AdminAccountRoleReplaceDto, AdminAccountStatusUpdateDto } from './rbac.dto';

@Controller('admin/settings/accounts')
export class AdminAccountController {
  constructor(
    @Inject(AdminRbacApplicationService)
    private readonly applicationService: AdminRbacApplicationService,
  ) {}

  @Get()
  @RequireRoutePermission('admin.settings.accounts.write')
  async list(
    @Headers('x-admin-session-account-id') accountId: string | undefined,
    @Headers('x-admin-session-role-code') roleCode: string | undefined,
  ) {
    return ok(await this.applicationService.listAccounts({ accountId, roleCode }));
  }

  @Get(':accountId/roles')
  @RequireRoutePermission('admin.settings.accounts.write')
  async listRoles(
    @Param('accountId') targetAccountId: string,
    @Headers('x-admin-session-account-id') accountId: string | undefined,
    @Headers('x-admin-session-role-code') roleCode: string | undefined,
  ) {
    return ok(await this.applicationService.listAccountRoles(targetAccountId, { accountId, roleCode }));
  }

  @Post()
  @RequireRoutePermission('admin.settings.accounts.write')
  async create(
    @Headers('x-admin-session-account-id') accountId: string | undefined,
    @Headers('x-admin-session-role-code') roleCode: string | undefined,
    @Body() body: AdminAccountCreateDto,
  ) {
    return ok(await this.applicationService.createAccount(body, { accountId, roleCode }));
  }

  @Put(':accountId/roles')
  @RequireRoutePermission('admin.settings.accounts.write')
  async replaceRoles(
    @Param('accountId') targetAccountId: string,
    @Headers('x-admin-session-account-id') accountId: string | undefined,
    @Headers('x-admin-session-role-code') roleCode: string | undefined,
    @Body() body: AdminAccountRoleReplaceDto,
  ) {
    return ok(await this.applicationService.replaceAccountRoles(targetAccountId, body, { accountId, roleCode }));
  }

  @Patch(':accountId/status')
  @RequireRoutePermission('admin.settings.accounts.write')
  async updateStatus(
    @Param('accountId') targetAccountId: string,
    @Headers('x-admin-session-account-id') accountId: string | undefined,
    @Headers('x-admin-session-role-code') roleCode: string | undefined,
    @Body() body: AdminAccountStatusUpdateDto,
  ) {
    return ok(await this.applicationService.updateAccountStatus(targetAccountId, body.status, { accountId, roleCode }));
  }
}
