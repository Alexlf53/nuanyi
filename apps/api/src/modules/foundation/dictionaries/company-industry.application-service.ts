import { Injectable } from '@nestjs/common';
import { companyIndustryOptions, type CompanyIndustryListDto } from '@nuanyi/shared-kernel';

@Injectable()
export class CompanyIndustryApplicationService {
  list(): CompanyIndustryListDto {
    return {
      items: companyIndustryOptions.map((value) => ({ value, label: value })),
    };
  }
}
