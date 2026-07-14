import { Body, Controller, Delete, Get, Headers, Inject, Param, Patch, Post, Put } from '@nestjs/common';
import { ok } from '../../../../common/dto/api-response.dto';
import { AdminRbacApplicationService } from './rbac.application-service';
import type { AdminRoleCreateDto, AdminRoleSaveDto, AdminRoleStatusUpdateDto } from './rbac.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';

@Controller('admin/settings/roles')
export class AdminRbacController {
  constructor(
    @Inject(AdminRbacApplicationService)
    private readonly applicationService: AdminRbacApplicationService,
  ) {}

  @Get()
  async list() {
    return ok(await this.applicationService.listRoles());
  }

  @Get(':roleId')
  async get(@Param('roleId') roleId: string) {
    return ok(await this.applicationService.getRole(roleId));
  }

  @Put(':roleId')
  @RequireRoutePermission('admin.settings.roles.write')
  async save(
    @Param('roleId') roleId: string,
    @Headers('x-admin-session-account-id') accountId: string | undefined,
    @Headers('x-admin-session-role-code') roleCode: string | undefined,
    @Body() body: AdminRoleSaveDto,
  ) {
    return ok(await this.applicationService.saveRole(roleId, body.permissionCodes ?? [], { accountId, roleCode }));
  }

  @Post()
  @RequireRoutePermission('admin.settings.roles.write')
  async create(
    @Headers('x-admin-session-account-id') accountId: string | undefined,
    @Headers('x-admin-session-role-code') roleCode: string | undefined,
    @Body() body: AdminRoleCreateDto,
  ) {
    return ok(await this.applicationService.createRole(body, { accountId, roleCode }));
  }

  @Patch(':roleId/status')
  @RequireRoutePermission('admin.settings.roles.write')
  async updateStatus(
    @Param('roleId') roleId: string,
    @Headers('x-admin-session-account-id') accountId: string | undefined,
    @Headers('x-admin-session-role-code') roleCode: string | undefined,
    @Body() body: AdminRoleStatusUpdateDto,
  ) {
    return ok(await this.applicationService.updateRoleStatus(roleId, body.roleStatus, { accountId, roleCode }));
  }

  @Delete(':roleId')
  @RequireRoutePermission('admin.settings.roles.write')
  async delete(
    @Param('roleId') roleId: string,
    @Headers('x-admin-session-account-id') accountId: string | undefined,
    @Headers('x-admin-session-role-code') roleCode: string | undefined,
  ) {
    return ok(await this.applicationService.deleteRole(roleId, { accountId, roleCode }));
  }
}
