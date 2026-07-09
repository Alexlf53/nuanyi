import { Body, Controller, Get, Headers, Inject, Param, Post, Query } from '@nestjs/common';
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

@Controller('admin/marketing/contact-leads')
export class AdminMarketingContactLeadController {
  constructor(
    @Inject(AdminMarketingContactLeadApplicationService)
    private readonly applicationService: AdminMarketingContactLeadApplicationService,
  ) {}

  @Get()
  async list(
    @Query() query: { identity?: 'enterprise' | 'jobseeker'; status?: AdminMarketingContactLeadListItemDto['status'] },
  ): Promise<ApiResponseDto<PageResponseDto<AdminMarketingContactLeadListItemDto>>> {
    return ok(await this.applicationService.list(query));
  }

  @Get(':leadId')
  async getDetail(@Param('leadId') leadId: string): Promise<ApiResponseDto<AdminMarketingContactLeadDetailDto>> {
    return ok(await this.applicationService.getDetail(leadId));
  }

  @Post(':leadId/assign')
  async assign(
    @Param('leadId') leadId: string,
    @Body() body: AssignMarketingContactLeadRequestDto,
  ): Promise<ApiResponseDto<AdminMarketingContactLeadDetailDto>> {
    return ok(await this.applicationService.assign(leadId, body));
  }

  @Post(':leadId/follow-records')
  async follow(
    @Param('leadId') leadId: string,
    @Headers('x-admin-session-account-id') accountId: string | undefined,
    @Body() body: FollowMarketingContactLeadRequestDto,
  ): Promise<ApiResponseDto<AdminMarketingContactLeadDetailDto>> {
    return ok(await this.applicationService.follow(leadId, body, accountId));
  }

  @Post(':leadId/complete')
  async complete(
    @Param('leadId') leadId: string,
    @Body() body: CompleteMarketingContactLeadRequestDto,
  ): Promise<ApiResponseDto<AdminMarketingContactLeadDetailDto>> {
    return ok(await this.applicationService.complete(leadId, body));
  }
}
