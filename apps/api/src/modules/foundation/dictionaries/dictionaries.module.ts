import { Module } from '@nestjs/common';

import { AdministrativeDivisionApplicationService } from './administrative-division.application-service';
import { AdministrativeDivisionController } from './administrative-division.controller';
import { AdministrativeDivisionRepository } from './administrative-division.repository';

@Module({
  controllers: [AdministrativeDivisionController],
  providers: [AdministrativeDivisionApplicationService, AdministrativeDivisionRepository],
})
export class DictionariesModule {}
