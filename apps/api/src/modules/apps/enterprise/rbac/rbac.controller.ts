import { Body, Controller, Delete, Get, Inject, Param, Patch, Post, Put, Req } from '@nestjs/common';
import { ok } from '../../../../common/dto/api-response.dto';
import { EnterpriseRbacApplicationService } from './rbac.application-service';
import type {
  EnterpriseAccountCreateDto,
  EnterpriseAccountRoleReplaceDto,
  EnterpriseRoleCreateDto,
  EnterpriseRoleSaveDto,
  EnterpriseRoleStatusUpdateDto,
} from './rbac.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { RequestContext } from '../../../foundation/auth/request-context';

@Controller('enterprise')
export class EnterpriseRbacController {
  constructor(
    @Inject(EnterpriseRbacApplicationService)
    private readonly applicationService: EnterpriseRbacApplicationService,
  ) {}

  @Get('accounts')
  @RequireRoutePermission('enterprise.accountSettings.manage')
  async listAccounts(@Req() request: { requestContext: RequestContext }) {
    return ok(await this.applicationService.listAccounts(request.requestContext));
  }

  @Post('accounts')
  @RequireRoutePermission('enterprise.accountSettings.manage')
  async createAccount(@Req() request: { requestContext: RequestContext }, @Body() body: EnterpriseAccountCreateDto) {
    return ok(await this.applicationService.createAccount(body, request.requestContext));
  }

  @Get('accounts/:accountId/roles')
  @RequireRoutePermission('enterprise.accountSettings.manage')
  async listAccountRoles(
    @Req() request: { requestContext: RequestContext },
    @Param('accountId') accountId: string,
  ) {
    return ok(await this.applicationService.listAccountRoles(accountId, request.requestContext));
  }

  @Put('accounts/:accountId/roles')
  @RequireRoutePermission('enterprise.accountSettings.manage')
  async replaceAccountRoles(
    @Req() request: { requestContext: RequestContext },
    @Param('accountId') accountId: string,
    @Body() body: EnterpriseAccountRoleReplaceDto,
  ) {
    return ok(await this.applicationService.replaceAccountRoles(accountId, body.roleIds ?? [], request.requestContext));
  }

  @Get('roles')
  @RequireRoutePermission('enterprise.roles.read')
  async listRoles() {
    return ok(await this.applicationService.listRoles());
  }

  @Post('roles')
  @RequireRoutePermission('enterprise.accountSettings.manage')
  async createRole(
    @Req() request: { requestContext: RequestContext },
    @Body() body: EnterpriseRoleCreateDto,
  ) {
    return ok(await this.applicationService.createRole(body, request.requestContext));
  }

  @Put('roles/:roleId')
  @RequireRoutePermission('enterprise.accountSettings.manage')
  async saveRole(
    @Param('roleId') roleId: string,
    @Req() request: { requestContext: RequestContext },
    @Body() body: EnterpriseRoleSaveDto,
  ) {
    return ok(await this.applicationService.saveRole(roleId, body.permissionCodes ?? [], request.requestContext));
  }

  @Patch('roles/:roleId/status')
  @RequireRoutePermission('enterprise.accountSettings.manage')
  async updateRoleStatus(
    @Param('roleId') roleId: string,
    @Req() request: { requestContext: RequestContext },
    @Body() body: EnterpriseRoleStatusUpdateDto,
  ) {
    return ok(await this.applicationService.updateRoleStatus(roleId, body.roleStatus, request.requestContext));
  }

  @Delete('roles/:roleId')
  @RequireRoutePermission('enterprise.accountSettings.manage')
  async deleteRole(
    @Param('roleId') roleId: string,
    @Req() request: { requestContext: RequestContext },
  ) {
    return ok(await this.applicationService.deleteRole(roleId, request.requestContext));
  }
}
