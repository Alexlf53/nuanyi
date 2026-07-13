import { Controller, Get, Inject, Param, Query } from '@nestjs/common';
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

@Controller('admin/entities')
export class AdminEntityAggregationController {
  constructor(
    @Inject(AdminEntityAggregationApplicationService)
    private readonly applicationService: AdminEntityAggregationApplicationService,
  ) {}

  @Get('disabled-persons')
  async listDisabledPersons(
    @Query() query: AdminEntityAggregationQueryDto,
  ): Promise<ApiResponseDto<PageResponseDto<AdminDisabledPersonEntityListItemDto>>> {
    return ok(await this.applicationService.listDisabledPersons(query));
  }

  @Get('disabled-persons/:userId')
  async getDisabledPerson(
    @Param('userId') userId: string,
  ): Promise<ApiResponseDto<AdminDisabledPersonEntityDetailDto>> {
    return ok(await this.applicationService.getDisabledPerson(userId));
  }

  @Get('companies')
  async listCompanies(
    @Query() query: AdminEntityAggregationQueryDto,
  ): Promise<ApiResponseDto<PageResponseDto<AdminCompanyEntityListItemDto>>> {
    return ok(await this.applicationService.listCompanies(query));
  }

  @Get('companies/:companyId')
  getCompany(
    @Param('companyId') companyId: string,
  ): ApiResponseDto<AdminCompanyEntityDetailDto> {
    return ok(this.applicationService.getCompany(companyId));
  }

  @Get('jobs')
  async listJobs(
    @Query() query: AdminEntityAggregationQueryDto,
  ): Promise<ApiResponseDto<PageResponseDto<AdminJobEntityListItemDto>>> {
    return ok(await this.applicationService.listJobs(query));
  }

  @Get('jobs/:jobId')
  getJob(
    @Param('jobId') jobId: string,
  ): ApiResponseDto<AdminJobEntityDetailDto> {
    return ok(this.applicationService.getJob(jobId));
  }
}
