import { Body, Controller, Get, Headers, Inject, Param, Post, Put, Req } from '@nestjs/common';
import { ok } from '../../../../common/dto/api-response.dto';
import { EnterpriseRbacApplicationService } from './rbac.application-service';
import type { EnterpriseAccountCreateDto, EnterpriseAccountRoleReplaceDto, EnterpriseRoleSaveDto } from './rbac.dto';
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
  async listRoles() {
    return ok(await this.applicationService.listRoles());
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
}
