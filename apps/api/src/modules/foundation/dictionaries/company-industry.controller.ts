import { Controller, Get, Inject } from '@nestjs/common';
import { type CompanyIndustryListDto } from '@nuanyi/shared-kernel';

import { ApiResponseDto, ok } from '../../../common/dto/api-response.dto';
import { CompanyIndustryApplicationService } from './company-industry.application-service';

@Controller('dictionaries/company-industries')
export class CompanyIndustryController {
  constructor(
    @Inject(CompanyIndustryApplicationService)
    private readonly applicationService: CompanyIndustryApplicationService,
  ) {}

  @Get()
  list(): ApiResponseDto<CompanyIndustryListDto> {
    return ok(this.applicationService.list());
  }
}
