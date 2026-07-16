import { Body, Controller, Get, Inject, Param, Patch, Query, Req } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { PageResponseDto } from '../../../../common/dto/pagination.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { RequestContext } from '../../../foundation/auth/request-context';
import { AdminDisabledMemberApplicationService } from './disabled-member.application-service';
import {
  AdminDisabledMemberChangeLogDto,
  AdminDisabledMemberListItemDto,
  AdminDisabledMemberListQueryDto,
  UpdateAdminDisabledMemberTierDto,
} from './disabled-member.dto';

@Controller('admin/disabled-members')
export class AdminDisabledMemberController {
  constructor(
    @Inject(AdminDisabledMemberApplicationService)
    private readonly applicationService: AdminDisabledMemberApplicationService,
  ) {}

  @Get()
  @RequireRoutePermission('admin.disabledMembers.list')
  async list(
    @Query() query: AdminDisabledMemberListQueryDto,
  ): Promise<ApiResponseDto<PageResponseDto<AdminDisabledMemberListItemDto>>> {
    return ok(await this.applicationService.list(query));
  }

  @Patch(':userId/tier')
  @RequireRoutePermission('admin.disabledMembers.updateTier')
  async updateTier(
    @Param('userId') userId: string,
    @Req() request: { requestContext: RequestContext },
    @Body() body: UpdateAdminDisabledMemberTierDto,
  ): Promise<ApiResponseDto<AdminDisabledMemberListItemDto>> {
    return ok(await this.applicationService.updateTier(userId, body, request.requestContext));
  }

  @Get(':userId/tier-change-logs')
  @RequireRoutePermission('admin.disabledMembers.changeLogs')
  async listChangeLogs(
    @Param('userId') userId: string,
    @Query() query: AdminDisabledMemberListQueryDto,
  ): Promise<ApiResponseDto<PageResponseDto<AdminDisabledMemberChangeLogDto>>> {
    return ok(await this.applicationService.listChangeLogs(userId, query));
  }
}
