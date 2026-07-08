import {
  type StandardJobCatalogItemDto,
  type StandardJobCatalogListDto,
} from '@nuanyi/shared-kernel';

export type EnterpriseStandardJobCatalogItemDto = StandardJobCatalogItemDto;
export type EnterpriseStandardJobCatalogListDto = StandardJobCatalogListDto;

export interface EnterpriseStandardJobCatalogQueryDto {
  keyword?: string;
  category?: string;
}
