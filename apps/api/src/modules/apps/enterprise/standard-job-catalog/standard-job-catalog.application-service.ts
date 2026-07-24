import { Inject, Injectable } from '@nestjs/common';
import { StandardJobCatalogApplicationService } from '../../../foundation/dictionaries/standard-job-catalog.application-service';
import {
  EnterpriseStandardJobCatalogItemDto,
  EnterpriseStandardJobCatalogListDto,
  EnterpriseStandardJobCatalogQueryDto,
} from './standard-job-catalog.dto';

@Injectable()
export class EnterpriseStandardJobCatalogApplicationService {
  constructor(
    @Inject(StandardJobCatalogApplicationService)
    private readonly standardJobCatalogApplicationService: StandardJobCatalogApplicationService,
  ) {}

  list(query: EnterpriseStandardJobCatalogQueryDto): EnterpriseStandardJobCatalogListDto {
    return this.standardJobCatalogApplicationService.list(query);
  }

  get(code: string): EnterpriseStandardJobCatalogItemDto {
    return this.standardJobCatalogApplicationService.get(code);
  }
}
