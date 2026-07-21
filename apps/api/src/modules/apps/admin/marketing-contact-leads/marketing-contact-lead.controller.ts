import { Body, Controller, Get, Inject, Param, Post, Query, Req } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { PageResponseDto } from '../../../../common/dto/pagination.dto';
import { AdminMarketingContactLeadApplicationService } from './marketing-contact-lead.application-service';
import type {
  AdminMarketingContactLeadDetailDto,
  AdminMarketingContactLeadListItemDto,
  AssignMarketingContactLeadRequestDto,
  CompleteMarketingContactLeadRequestDto,
  FollowMarketingContactLeadRequestDto,
} from './marketing-contact-lead.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { RequestContext } from '../../../foundation/auth/request-context';

@Controller('admin/marketing/contact-leads')
export class AdminMarketingContactLeadController {
  constructor(
    @Inject(AdminMarketingContactLeadApplicationService)
    private readonly applicationService: AdminMarketingContactLeadApplicationService,
  ) {}

  @Get()
  @RequireRoutePermission('admin.marketingContactLeads.list')
  async list(
    @Query() query: { identity?: 'enterprise' | 'jobseeker'; status?: AdminMarketingContactLeadListItemDto['status'] },
  ): Promise<ApiResponseDto<PageResponseDto<AdminMarketingContactLeadListItemDto>>> {
    return ok(await this.applicationService.list(query));
  }

  @Get(':leadId')
  @RequireRoutePermission('admin.marketingContactLeads.detail')
  async getDetail(@Param('leadId') leadId: string): Promise<ApiResponseDto<AdminMarketingContactLeadDetailDto>> {
    return ok(await this.applicationService.getDetail(leadId));
  }

  @Post(':leadId/assign')
  @RequireRoutePermission('admin.marketingContactLeads.assign')
  async assign(
    @Param('leadId') leadId: string,
    @Body() body: AssignMarketingContactLeadRequestDto,
  ): Promise<ApiResponseDto<AdminMarketingContactLeadDetailDto>> {
    return ok(await this.applicationService.assign(leadId, body));
  }

  @Post(':leadId/follow-records')
  @RequireRoutePermission('admin.marketingContactLeads.follow')
  async follow(
    @Param('leadId') leadId: string,
    @Req() request: { requestContext: RequestContext },
    @Body() body: FollowMarketingContactLeadRequestDto,
  ): Promise<ApiResponseDto<AdminMarketingContactLeadDetailDto>> {
    return ok(await this.applicationService.follow(leadId, body, request.requestContext));
  }

  @Post(':leadId/complete')
  @RequireRoutePermission('admin.marketingContactLeads.complete')
  async complete(
    @Param('leadId') leadId: string,
    @Body() body: CompleteMarketingContactLeadRequestDto,
  ): Promise<ApiResponseDto<AdminMarketingContactLeadDetailDto>> {
    return ok(await this.applicationService.complete(leadId, body));
  }
}
