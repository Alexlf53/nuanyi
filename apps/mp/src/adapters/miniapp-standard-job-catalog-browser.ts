import type { StandardJobCatalogItemDto, StandardJobCatalogQueryDto } from '@nuanyi/shared-kernel';

export function listStandardJobCatalogCategories(items: StandardJobCatalogItemDto[]) {
  return [...new Set(items.map((item) => item.category))];
}

export function toStandardJobSelection(item: StandardJobCatalogItemDto) {
  return { code: item.code, name: item.name };
}

export function buildStandardJobCatalogQuery(keyword: string, category: string): StandardJobCatalogQueryDto {
  const normalizedKeyword = keyword.trim();
  return normalizedKeyword ? { keyword: normalizedKeyword } : { category };
}
