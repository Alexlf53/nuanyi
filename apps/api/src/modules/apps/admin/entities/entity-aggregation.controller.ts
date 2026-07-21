import { Controller, Get, Inject, Param, Query, Req } from '@nestjs/common';
import {
  AdminCompanyEntityDetailDto,
  AdminCompanyEntityListItemDto,
  AdminDisabledPersonEntityDetailDto,
  AdminDisabledPersonEntityListItemDto,
  AdminEntityAggregationQueryDto,
  AdminJobEntityDetailDto,
  AdminJobEntityListItemDto,
  PageResponseDto,
} from '@nuanyi/shared-kernel';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { AdminEntityAggregationApplicationService } from './entity-aggregation.application-service';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { RequestContext } from '../../../foundation/auth/request-context';

@Controller('admin/entities')
export class AdminEntityAggregationController {
  constructor(
    @Inject(AdminEntityAggregationApplicationService)
    private readonly applicationService: AdminEntityAggregationApplicationService,
  ) {}

  @Get('disabled-persons')
  @RequireRoutePermission('admin.entities.list')
  async listDisabledPersons(
    @Query() query: AdminEntityAggregationQueryDto, @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<PageResponseDto<AdminDisabledPersonEntityListItemDto>>> {
    return ok(await this.applicationService.listDisabledPersons(query, request.requestContext));
  }

  @Get('disabled-persons/:userId')
  @RequireRoutePermission('admin.entities.detail')
  async getDisabledPerson(
    @Param('userId') userId: string, @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<AdminDisabledPersonEntityDetailDto>> {
    return ok(await this.applicationService.getDisabledPerson(userId, request.requestContext));
  }

  @Get('companies')
  @RequireRoutePermission('admin.entities.list')
  async listCompanies(
    @Query() query: AdminEntityAggregationQueryDto, @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<PageResponseDto<AdminCompanyEntityListItemDto>>> {
    return ok(await this.applicationService.listCompanies(query, request.requestContext));
  }

  @Get('companies/:companyId')
  @RequireRoutePermission('admin.entities.detail')
  getCompany(
    @Param('companyId') companyId: string, @Req() request: { requestContext: RequestContext },
  ): ApiResponseDto<AdminCompanyEntityDetailDto> {
    return ok(this.applicationService.getCompany(companyId, request.requestContext));
  }

  @Get('jobs')
  @RequireRoutePermission('admin.entities.list')
  async listJobs(
    @Query() query: AdminEntityAggregationQueryDto, @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<PageResponseDto<AdminJobEntityListItemDto>>> {
    return ok(await this.applicationService.listJobs(query, request.requestContext));
  }

  @Get('jobs/:jobId')
  @RequireRoutePermission('admin.entities.detail')
  getJob(
    @Param('jobId') jobId: string, @Req() request: { requestContext: RequestContext },
  ): ApiResponseDto<AdminJobEntityDetailDto> {
    return ok(this.applicationService.getJob(jobId, request.requestContext));
  }
}
