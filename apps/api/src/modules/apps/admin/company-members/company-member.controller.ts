import { Body, Controller, Get, Inject, Param, Patch, Query, Req } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { PageResponseDto } from '../../../../common/dto/pagination.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { RequestContext } from '../../../foundation/auth/request-context';
import { AdminCompanyMemberApplicationService } from './company-member.application-service';
import {
  AdminCompanyMemberChangeLogDto,
  AdminCompanyMemberListItemDto,
  AdminCompanyMemberListQueryDto,
  UpdateAdminCompanyMemberTierDto,
} from './company-member.dto';

@Controller('admin/company-members')
export class AdminCompanyMemberController {
  constructor(
    @Inject(AdminCompanyMemberApplicationService)
    private readonly applicationService: AdminCompanyMemberApplicationService,
  ) {}

  @Get()
  @RequireRoutePermission('admin.companyMembers.list')
  async list(
    @Query() query: AdminCompanyMemberListQueryDto,
  ): Promise<ApiResponseDto<PageResponseDto<AdminCompanyMemberListItemDto>>> {
    return ok(await this.applicationService.list(query));
  }

  @Patch(':companyId/tier')
  @RequireRoutePermission('admin.companyMembers.updateTier')
  async updateTier(
    @Param('companyId') companyId: string,
    @Req() request: { requestContext: RequestContext },
    @Body() body: UpdateAdminCompanyMemberTierDto,
  ): Promise<ApiResponseDto<AdminCompanyMemberListItemDto>> {
    return ok(await this.applicationService.updateTier(companyId, body, request.requestContext));
  }

  @Get(':companyId/tier-change-logs')
  @RequireRoutePermission('admin.companyMembers.changeLogs')
  async listChangeLogs(
    @Param('companyId') companyId: string,
    @Query() query: AdminCompanyMemberListQueryDto,
  ): Promise<ApiResponseDto<PageResponseDto<AdminCompanyMemberChangeLogDto>>> {
    return ok(await this.applicationService.listChangeLogs(companyId, query));
  }
}
