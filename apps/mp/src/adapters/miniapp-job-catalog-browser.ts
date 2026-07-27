import type { JobCatalogLeafDto, JobCatalogLeafSearchItemDto, JobCatalogTreeDto } from '@nuanyi/shared-kernel';
import type { MiniappJobCatalogLeavesQuery } from './miniapp-job-catalog-api';

export interface JobCatalogBrowseSelection {
  level1Name: string;
  level2Name: string;
}

export interface JobCatalogLeafSelection {
  id: string;
  name: string;
  level1Name: string;
  level2Name: string;
}

export function createInitialJobCatalogBrowseSelection(tree: JobCatalogTreeDto): JobCatalogBrowseSelection | undefined {
  const level1 = tree.categories[0];
  const level2 = level1?.categories[0];
  return level1 && level2 ? { level1Name: level1.name, level2Name: level2.name } : undefined;
}

export function getJobCatalogLeaves(tree: JobCatalogTreeDto, selection: JobCatalogBrowseSelection): JobCatalogLeafDto[] {
  return tree.categories.find((item) => item.name === selection.level1Name)
    ?.categories.find((item) => item.name === selection.level2Name)
    ?.leaves ?? [];
}

export function buildMiniappJobCatalogLeavesQuery(keyword: string, selection: JobCatalogBrowseSelection): MiniappJobCatalogLeavesQuery {
  const normalizedKeyword = keyword.trim();
  return normalizedKeyword
    ? { keyword: normalizedKeyword, page: 1, pageSize: 20 }
    : { level1Name: selection.level1Name, level2Name: selection.level2Name, page: 1, pageSize: 20 };
}

export function toJobCatalogLeafSelection(item: JobCatalogLeafDto | JobCatalogLeafSearchItemDto, selection?: JobCatalogBrowseSelection): JobCatalogLeafSelection {
  if ('level1Name' in item) {
    return item;
  }
  if (!selection) {
    throw new Error('请选择职位分类后再选择职位');
  }
  return { ...item, ...selection };
}
