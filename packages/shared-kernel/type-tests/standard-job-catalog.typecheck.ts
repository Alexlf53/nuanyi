import { standardJobCatalogItems, type StandardJobCatalogItemDto } from '../src';

const firstItem: StandardJobCatalogItemDto = standardJobCatalogItems[0]!;

if (!firstItem.code || !firstItem.name || !firstItem.category) {
  throw new Error('standard job catalog item must expose code, name, and category');
}
