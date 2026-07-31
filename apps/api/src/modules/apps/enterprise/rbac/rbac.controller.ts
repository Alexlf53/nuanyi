import { BadRequestException, Body, Controller, Delete, Get, Inject, Param, Patch, Post, Put, Query, Req } from '@nestjs/common';
import { ok } from '../../../../common/dto/api-response.dto';
import { EnterpriseRbacApplicationService } from './rbac.application-service';
import type {
  EnterpriseAccountCreateDto,
  EnterpriseAccountListQueryDto,
  EnterpriseAccountNameUpdateDto,
  EnterpriseAccountStatusUpdateDto,
  EnterpriseAccountRoleReplaceDto,
  EnterpriseRoleCreateDto,
  EnterpriseRoleSaveDto,
  EnterpriseRoleStatusUpdateDto,
  EnterpriseRoleListQueryDto,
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
  async listAccounts(@Req() request: { requestContext: RequestContext }, @Query() query: EnterpriseAccountListQueryDto) {
    return ok(await this.applicationService.listAccounts(request.requestContext, query));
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
    return ok(await this.applicationService.replaceAccountRoles(accountId, requireRoleIds(body), request.requestContext));
  }

  @Put('accounts/:accountId/name')
  @RequireRoutePermission('enterprise.accountSettings.manage')
  async updateAccountName(
    @Req() request: { requestContext: RequestContext },
    @Param('accountId') accountId: string,
    @Body() body: EnterpriseAccountNameUpdateDto,
  ) {
    return ok(await this.applicationService.updateAccountName(accountId, requireAccountNameUpdateBody(body), request.requestContext));
  }

  @Patch('accounts/:accountId/status')
  @RequireRoutePermission('enterprise.accountSettings.manage')
  async updateAccountStatus(
    @Req() request: { requestContext: RequestContext },
    @Param('accountId') accountId: string,
    @Body() body: EnterpriseAccountStatusUpdateDto,
  ) {
    return ok(await this.applicationService.updateAccountStatus(accountId, requireAccountStatusUpdateBody(body), request.requestContext));
  }

  @Get('roles')
  @RequireRoutePermission('enterprise.roles.read')
  async listRoles(@Req() request: { requestContext: RequestContext }, @Query() query: EnterpriseRoleListQueryDto) {
    return ok(await this.applicationService.listRoles(request.requestContext, query));
  }

  @Post('roles')
  @RequireRoutePermission('enterprise.accountSettings.manage')
  async createRole(
    @Req() request: { requestContext: RequestContext },
    @Body() body: EnterpriseRoleCreateDto,
  ) {
    return ok(await this.applicationService.createRole(requireRoleCreateBody(body), request.requestContext));
  }

  @Put('roles/:roleId')
  @RequireRoutePermission('enterprise.accountSettings.manage')
  async saveRole(
    @Param('roleId') roleId: string,
    @Req() request: { requestContext: RequestContext },
    @Body() body: EnterpriseRoleSaveDto,
  ) {
    return ok(await this.applicationService.saveRole(roleId, requireRoleSaveBody(body), request.requestContext));
  }

  @Patch('roles/:roleId/status')
  @RequireRoutePermission('enterprise.accountSettings.manage')
  async updateRoleStatus(
    @Param('roleId') roleId: string,
    @Req() request: { requestContext: RequestContext },
    @Body() body: EnterpriseRoleStatusUpdateDto,
  ) {
    return ok(await this.applicationService.updateRoleStatus(roleId, requireRoleStatus(body), request.requestContext));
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

function requireRoleCreateBody(body: EnterpriseRoleCreateDto | undefined | null): EnterpriseRoleCreateDto {
  rejectClientRoleIdentifier(body);
  if (!body || typeof body !== 'object') throw invalidRbacBody();
  return body;
}
function requireRoleIds(body: EnterpriseAccountRoleReplaceDto | undefined | null): string[] { if (!body || !Array.isArray(body.roleIds)) throw invalidRbacBody(); return body.roleIds; }
function requireAccountNameUpdateBody(body: EnterpriseAccountNameUpdateDto | undefined | null): EnterpriseAccountNameUpdateDto {
  if (!body || typeof body.name !== 'string') throw invalidRbacBody();
  return body;
}
function requireAccountStatusUpdateBody(body: EnterpriseAccountStatusUpdateDto | undefined | null): EnterpriseAccountStatusUpdateDto {
  if (!body || (body.status !== 'active' && body.status !== 'disabled')) throw invalidRbacBody();
  return body;
}
function requireRoleSaveBody(body: EnterpriseRoleSaveDto | undefined | null): EnterpriseRoleSaveDto {
  rejectClientRoleIdentifier(body);
  if (!body || !Array.isArray(body.permissionCodes)) throw invalidRbacBody();
  return body;
}
function requireRoleStatus(body: EnterpriseRoleStatusUpdateDto | undefined | null): EnterpriseRoleStatusUpdateDto['roleStatus'] { if (!body?.roleStatus) throw invalidRbacBody(); return body.roleStatus; }
function rejectClientRoleIdentifier(body: unknown): void {
  if (body && typeof body === 'object' && ('roleCode' in body || 'roleId' in body)) throw invalidRbacBody();
}
function invalidRbacBody(): BadRequestException { return new BadRequestException({ success: false, error: { code: 'ENTERPRISE_RBAC_INVALID_BODY', message: '角色请求体无效' } }); }
