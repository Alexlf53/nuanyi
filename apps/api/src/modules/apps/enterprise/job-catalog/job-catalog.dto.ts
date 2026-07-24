import type {
  JobCatalogLeafSearchDto,
  JobCatalogTreeDto,
} from '@nuanyi/shared-kernel';

export type EnterpriseJobCatalogTreeDto = JobCatalogTreeDto;
export type EnterpriseJobCatalogLeafSearchDto = JobCatalogLeafSearchDto;

export interface EnterpriseJobCatalogLeavesQueryDto {
  keyword?: string;
  limit?: string;
}
