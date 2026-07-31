import { Body, Controller, Get, Inject, Param, Post, Query, Req, Res } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { EnterprisePublicTalentResumeDto } from '@nuanyi/shared-kernel';
import { AdminLeadQuery } from '../../../domain/applications/resume-lead.domain-service';
import { AdminApplicationLeadApplicationService } from './application-lead.application-service';
import { AdminApplicationLeadResumeReadApplicationService } from './application-lead-resume-read.application-service';
import {
  AdminApplicationLeadDetailDto,
  AdminApplicationLeadListResponseDto,
  AdminApplicationLeadUnifiedFollowupRequestDto,
  AssignApplicationLeadRequestDto,
  CompleteApplicationLeadRequestDto,
  FollowApplicationLeadRequestDto,
  OverrideApplicationLeadStatusRequestDto,
} from './application-lead.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { RequestContext } from '../../../foundation/auth/request-context';

@Controller('admin/application-leads')
export class AdminApplicationLeadController {
  constructor(
    @Inject(AdminApplicationLeadApplicationService)
    private readonly applicationService: AdminApplicationLeadApplicationService,
    @Inject(AdminApplicationLeadResumeReadApplicationService)
    private readonly resumeReadService: AdminApplicationLeadResumeReadApplicationService,
  ) {}

  @Get()
  @RequireRoutePermission('admin.applicationLeads.list')
  async list(
    @Req() request: { requestContext: RequestContext },
    @Query() query: AdminLeadQuery,
  ): Promise<ApiResponseDto<AdminApplicationLeadListResponseDto>> {
    return ok(await this.applicationService.list(request.requestContext, query));
  }

  @Get(':leadId/resume')
  @RequireRoutePermission('admin.applicationLeads.detail')
  async getResume(
    @Param('leadId') leadId: string,
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<EnterprisePublicTalentResumeDto>> {
    return ok(await this.resumeReadService.get(request.requestContext, leadId));
  }

  @Get(':leadId/resume/avatar')
  @RequireRoutePermission('admin.applicationLeads.detail')
  async readResumeAvatar(
    @Param('leadId') leadId: string,
    @Req() request: { requestContext: RequestContext },
    @Res() response: { setHeader(name: string, value: string | number): void; send(body: Buffer): void },
  ): Promise<void> {
    const file = await this.resumeReadService.readAvatar(request.requestContext, leadId);
    response.setHeader('content-type', file.mimeType);
    response.setHeader('content-length', file.bytes.length);
    response.send(file.bytes);
  }

  @Get(':leadId')
  @RequireRoutePermission('admin.applicationLeads.detail')
  async get(
    @Param('leadId') leadId: string,
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<AdminApplicationLeadDetailDto>> {
    return ok(await this.applicationService.getDetail(request.requestContext, leadId));
  }

  @Post(':leadId/assign')
  @RequireRoutePermission('admin.applicationLeads.assign')
  async assign(
    @Param('leadId') leadId: string,
    @Req() request: { requestContext: RequestContext },
    @Body() body: AssignApplicationLeadRequestDto,
  ): Promise<ApiResponseDto<AdminApplicationLeadDetailDto>> {
    return ok(await this.applicationService.assign(request.requestContext, leadId, body));
  }

  @Post(':leadId/follow-records')
  @RequireRoutePermission('admin.applicationLeads.follow')
  async follow(
    @Param('leadId') leadId: string,
    @Req() request: { requestContext: RequestContext },
    @Body() body: FollowApplicationLeadRequestDto,
  ): Promise<ApiResponseDto<AdminApplicationLeadDetailDto>> {
    return ok(await this.applicationService.follow(request.requestContext, leadId, body));
  }

  @Post('applications/:applicationId/follow-up')
  @RequireRoutePermission('admin.applicationLeads.follow')
  async unifiedFollowup(
    @Param('applicationId') applicationId: string,
    @Req() request: { requestContext: RequestContext },
    @Body() body: AdminApplicationLeadUnifiedFollowupRequestDto,
  ): Promise<ApiResponseDto<AdminApplicationLeadDetailDto>> {
    return ok(await this.applicationService.unifiedFollowup(request.requestContext, applicationId, body));
  }

  @Post(':leadId/complete')
  @RequireRoutePermission('admin.applicationLeads.complete')
  async complete(
    @Param('leadId') leadId: string,
    @Req() request: { requestContext: RequestContext },
    @Body() body: CompleteApplicationLeadRequestDto,
  ): Promise<ApiResponseDto<AdminApplicationLeadDetailDto>> {
    return ok(await this.applicationService.complete(request.requestContext, leadId, body));
  }

  @Post(':leadId/override-status')
  @RequireRoutePermission('admin.applicationLeads.complete')
  async overrideStatus(
    @Param('leadId') leadId: string,
    @Req() request: { requestContext: RequestContext },
    @Body() body: OverrideApplicationLeadStatusRequestDto,
  ): Promise<ApiResponseDto<AdminApplicationLeadDetailDto>> {
    return ok(await this.applicationService.overrideStatus(request.requestContext, leadId, body));
  }
}
