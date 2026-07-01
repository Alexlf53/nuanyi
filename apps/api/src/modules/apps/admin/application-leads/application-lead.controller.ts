import { Controller, Get, Headers, Inject, Param, Query } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { PageResponseDto } from '../../../../common/dto/pagination.dto';
import { AdminLeadQuery } from '../../../domain/applications/resume-lead.domain-service';
import { AdminApplicationLeadApplicationService } from './application-lead.application-service';
import { AdminApplicationLeadDetailDto, AdminApplicationLeadListItemDto } from './application-lead.dto';

@Controller('admin/application-leads')
export class AdminApplicationLeadController {
  constructor(
    @Inject(AdminApplicationLeadApplicationService)
    private readonly applicationService: AdminApplicationLeadApplicationService,
  ) {}

  @Get()
  list(
    @Headers('x-admin-session-account-id') accountId: string | undefined,
    @Query() query: AdminLeadQuery,
  ): ApiResponseDto<PageResponseDto<AdminApplicationLeadListItemDto>> {
    return ok(this.applicationService.list({ accountId }, query));
  }

  @Get(':leadId')
  get(
    @Param('leadId') leadId: string,
    @Headers('x-admin-session-account-id') accountId: string | undefined,
  ): ApiResponseDto<AdminApplicationLeadDetailDto> {
    return ok(this.applicationService.getDetail({ accountId }, leadId));
  }
}
