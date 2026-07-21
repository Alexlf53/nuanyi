import { Controller, Get, Inject, Query } from '@nestjs/common';

import { type AdministrativeDivisionListDto } from '@nuanyi/shared-kernel';
import { ApiResponseDto, ok } from '../../../common/dto/api-response.dto';
import {
  AdministrativeDivisionApplicationService,
  type AdministrativeDivisionQueryDto,
} from './administrative-division.application-service';

@Controller('dictionaries/administrative-divisions')
export class AdministrativeDivisionController {
  constructor(
    @Inject(AdministrativeDivisionApplicationService)
    private readonly applicationService: AdministrativeDivisionApplicationService,
  ) {}

  @Get()
  async list(@Query() query: AdministrativeDivisionQueryDto): Promise<ApiResponseDto<AdministrativeDivisionListDto>> {
    return ok(await this.applicationService.list(query));
  }
}
