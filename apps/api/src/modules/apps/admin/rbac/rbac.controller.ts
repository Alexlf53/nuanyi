import { BadRequestException, Body, Controller, Delete, Get, Inject, Param, Patch, Post, Put, Req } from '@nestjs/common';
import { ok } from '../../../../common/dto/api-response.dto';
import { AdminRbacApplicationService } from './rbac.application-service';
import type { AdminRoleCreateDto, AdminRoleSaveDto, AdminRoleStatusUpdateDto } from './rbac.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { RequestContext } from '../../../foundation/auth/request-context';

@Controller('admin/settings/roles')
export class AdminRbacController {
  constructor(
    @Inject(AdminRbacApplicationService)
    private readonly applicationService: AdminRbacApplicationService,
  ) {}

  @Get()
  @RequireRoutePermission('admin.settings.roles.read')
  async list() {
    return ok(await this.applicationService.listRoles());
  }

  @Get(':roleId')
  @RequireRoutePermission('admin.settings.roles.read')
  async get(@Param('roleId') roleId: string) {
    return ok(await this.applicationService.getRole(roleId));
  }

  @Put(':roleId')
  @RequireRoutePermission('admin.settings.roles.write')
  async save(
    @Param('roleId') roleId: string,
    @Req() request: { requestContext: RequestContext },
    @Body() body: AdminRoleSaveDto,
  ) {
    return ok(await this.applicationService.saveRole(roleId, requireRoleUpdateBody(body), request.requestContext));
  }

  @Post()
  @RequireRoutePermission('admin.settings.roles.write')
  async create(
    @Req() request: { requestContext: RequestContext },
    @Body() body: AdminRoleCreateDto,
  ) {
    return ok(await this.applicationService.createRole(requireBody(body), request.requestContext));
  }

  @Patch(':roleId/status')
  @RequireRoutePermission('admin.settings.roles.write')
  async updateStatus(
    @Param('roleId') roleId: string,
    @Req() request: { requestContext: RequestContext },
    @Body() body: AdminRoleStatusUpdateDto,
  ) {
    return ok(await this.applicationService.updateRoleStatus(roleId, requireRoleStatus(body), request.requestContext));
  }

  @Delete(':roleId')
  @RequireRoutePermission('admin.settings.roles.write')
  async delete(
    @Param('roleId') roleId: string,
    @Req() request: { requestContext: RequestContext },
  ) {
    return ok(await this.applicationService.deleteRole(roleId, request.requestContext));
  }
}

function requireBody<T>(body: T | undefined | null): T {
  if (!body || typeof body !== 'object') throw invalidRbacBody();
  return body;
}

function requireRoleUpdateBody(body: AdminRoleSaveDto | undefined | null): AdminRoleSaveDto {
  if (!body || !Array.isArray(body.permissionCodes)) throw invalidRbacBody();
  if (body.roleName !== undefined && typeof body.roleName !== 'string') throw invalidRbacBody();
  if (body.scopeLabel !== undefined && typeof body.scopeLabel !== 'string') throw invalidRbacBody();
  return body;
}

function requireRoleStatus(body: AdminRoleStatusUpdateDto | undefined | null): AdminRoleStatusUpdateDto['roleStatus'] {
  if (!body?.roleStatus) throw invalidRbacBody();
  return body.roleStatus;
}

function invalidRbacBody(): BadRequestException {
  return new BadRequestException({ success: false, error: { code: 'ADMIN_RBAC_INVALID_BODY', message: '角色请求体无效' } });
}
