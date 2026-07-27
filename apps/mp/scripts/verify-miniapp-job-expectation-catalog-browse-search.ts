import assert from 'node:assert/strict';
import type { StandardJobCatalogItemDto } from '@nuanyi/shared-kernel';
import {
  buildStandardJobCatalogQuery,
  listStandardJobCatalogCategories,
  toStandardJobSelection,
} from '../src/adapters/miniapp-standard-job-catalog-browser.ts';

const catalog: StandardJobCatalogItemDto[] = [
  { code: 'OCC-CS-001', name: '售后客服专员', category: '客服' },
  { code: 'OCC-CS-002', name: '在线客服专员', category: '客服' },
  { code: 'OCC-WY-001', name: '文员', category: '文员' },
];

assert.deepEqual(listStandardJobCatalogCategories(catalog), ['客服', '文员']);
assert.deepEqual(buildStandardJobCatalogQuery('', '客服'), { category: '客服' });
assert.deepEqual(buildStandardJobCatalogQuery('  客服  ', '文员'), { keyword: '客服' });
assert.deepEqual(toStandardJobSelection(catalog[2]!), { code: 'OCC-WY-001', name: '文员' });

console.info('miniapp job expectation catalog browse and search verification passed');
