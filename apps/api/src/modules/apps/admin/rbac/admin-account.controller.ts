import { Body, Controller, Get, Inject, Param, Patch, Post, Put, Query, Req } from '@nestjs/common';
import { ok } from '../../../../common/dto/api-response.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { AdminRbacApplicationService } from './rbac.application-service';
import type {
  AdminAccountCreateDto,
  AdminAccountListQueryDto,
  AdminAccountRoleReplaceDto,
  AdminAccountStatusUpdateDto,
} from './rbac.dto';
import { RequestContext } from '../../../foundation/auth/request-context';

@Controller('admin/settings/accounts')
export class AdminAccountController {
  constructor(
    @Inject(AdminRbacApplicationService)
    private readonly applicationService: AdminRbacApplicationService,
  ) {}

  @Get()
  @RequireRoutePermission('admin.settings.accounts.write')
  async list(
    @Req() request: { requestContext: RequestContext },
    @Query() query: AdminAccountListQueryDto,
  ) {
    return ok(await this.applicationService.listAccounts(request.requestContext, query));
  }

  @Get(':accountId/roles')
  @RequireRoutePermission('admin.settings.accounts.write')
  async listRoles(
    @Param('accountId') targetAccountId: string,
    @Req() request: { requestContext: RequestContext },
  ) {
    return ok(await this.applicationService.listAccountRoles(targetAccountId, request.requestContext));
  }

  @Post()
  @RequireRoutePermission('admin.settings.accounts.write')
  async create(
    @Req() request: { requestContext: RequestContext },
    @Body() body: AdminAccountCreateDto,
  ) {
    return ok(await this.applicationService.createAccount(body, request.requestContext));
  }

  @Put(':accountId/roles')
  @RequireRoutePermission('admin.settings.accounts.write')
  async replaceRoles(
    @Param('accountId') targetAccountId: string,
    @Req() request: { requestContext: RequestContext },
    @Body() body: AdminAccountRoleReplaceDto,
  ) {
    return ok(await this.applicationService.replaceAccountRoles(targetAccountId, body, request.requestContext));
  }

  @Patch(':accountId/status')
  @RequireRoutePermission('admin.settings.accounts.write')
  async updateStatus(
    @Param('accountId') targetAccountId: string,
    @Req() request: { requestContext: RequestContext },
    @Body() body: AdminAccountStatusUpdateDto,
  ) {
    return ok(await this.applicationService.updateAccountStatus(targetAccountId, body.status, request.requestContext));
  }
}
