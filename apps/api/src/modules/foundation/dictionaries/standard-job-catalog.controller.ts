import { Controller, Get, Inject, Query } from '@nestjs/common';
import {
  type StandardJobCatalogListDto,
  type StandardJobCatalogQueryDto,
} from '@nuanyi/shared-kernel';

import { ApiResponseDto, ok } from '../../../common/dto/api-response.dto';
import { StandardJobCatalogApplicationService } from './standard-job-catalog.application-service';

@Controller('dictionaries/standard-job-catalog')
export class StandardJobCatalogController {
  constructor(
    @Inject(StandardJobCatalogApplicationService)
    private readonly applicationService: StandardJobCatalogApplicationService,
  ) {}

  @Get()
  list(@Query() query: StandardJobCatalogQueryDto): ApiResponseDto<StandardJobCatalogListDto> {
    return ok(this.applicationService.list(query));
  }
}
