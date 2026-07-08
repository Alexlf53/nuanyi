import { Controller, Get, Inject, Param, Query } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import {
  EnterpriseStandardJobCatalogApplicationService,
} from './standard-job-catalog.application-service';
import {
  EnterpriseStandardJobCatalogItemDto,
  EnterpriseStandardJobCatalogListDto,
  EnterpriseStandardJobCatalogQueryDto,
} from './standard-job-catalog.dto';

@Controller('enterprise/standard-job-catalog')
export class EnterpriseStandardJobCatalogController {
  constructor(
    @Inject(EnterpriseStandardJobCatalogApplicationService)
    private readonly applicationService: EnterpriseStandardJobCatalogApplicationService,
  ) {}

  @Get()
  list(
    @Query() query: EnterpriseStandardJobCatalogQueryDto,
  ): ApiResponseDto<EnterpriseStandardJobCatalogListDto> {
    return ok(this.applicationService.list(query));
  }

  @Get(':code')
  get(@Param('code') code: string): ApiResponseDto<EnterpriseStandardJobCatalogItemDto> {
    return ok(this.applicationService.get(code));
  }
}
