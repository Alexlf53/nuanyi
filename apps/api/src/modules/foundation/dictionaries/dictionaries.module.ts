import { Module } from '@nestjs/common';

import { AdministrativeDivisionApplicationService } from './administrative-division.application-service';
import { AdministrativeDivisionController } from './administrative-division.controller';
import { AdministrativeDivisionRepository } from './administrative-division.repository';
import { CompanyIndustryApplicationService } from './company-industry.application-service';
import { CompanyIndustryController } from './company-industry.controller';

@Module({
  controllers: [AdministrativeDivisionController, CompanyIndustryController],
  providers: [AdministrativeDivisionApplicationService, AdministrativeDivisionRepository, CompanyIndustryApplicationService],
})
export class DictionariesModule {}
