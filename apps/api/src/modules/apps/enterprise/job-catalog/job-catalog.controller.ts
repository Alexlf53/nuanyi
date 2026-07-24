import { Controller, Get, Inject, Query } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { EnterpriseJobCatalogApplicationService } from './job-catalog.application-service';
import {
  EnterpriseJobCatalogLeafSearchDto,
  EnterpriseJobCatalogLeavesQueryDto,
  EnterpriseJobCatalogTreeDto,
} from './job-catalog.dto';

@Controller('enterprise/job-catalog')
export class EnterpriseJobCatalogController {
  constructor(
    @Inject(EnterpriseJobCatalogApplicationService)
    private readonly applicationService: EnterpriseJobCatalogApplicationService,
  ) {}

  @Get('tree')
  async tree(): Promise<ApiResponseDto<EnterpriseJobCatalogTreeDto>> {
    return ok(await this.applicationService.tree());
  }

  @Get('leaves')
  async leaves(
    @Query() query: EnterpriseJobCatalogLeavesQueryDto,
  ): Promise<ApiResponseDto<EnterpriseJobCatalogLeafSearchDto>> {
    return ok(await this.applicationService.leaves(query.keyword, query.limit));
  }
}
