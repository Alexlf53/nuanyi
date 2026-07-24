import { Module } from '@nestjs/common';

import { AdministrativeDivisionApplicationService } from './administrative-division.application-service';
import { AdministrativeDivisionController } from './administrative-division.controller';
import { AdministrativeDivisionRepository } from './administrative-division.repository';
import { CompanyIndustryApplicationService } from './company-industry.application-service';
import { CompanyIndustryController } from './company-industry.controller';
import { StandardJobCatalogApplicationService } from './standard-job-catalog.application-service';
import { StandardJobCatalogController } from './standard-job-catalog.controller';

@Module({
  controllers: [AdministrativeDivisionController, CompanyIndustryController, StandardJobCatalogController],
  providers: [
    AdministrativeDivisionApplicationService,
    AdministrativeDivisionRepository,
    CompanyIndustryApplicationService,
    StandardJobCatalogApplicationService,
  ],
  exports: [StandardJobCatalogApplicationService],
})
export class DictionariesModule {}
