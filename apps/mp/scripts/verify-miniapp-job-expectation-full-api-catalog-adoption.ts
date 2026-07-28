import assert from 'node:assert/strict';
import type { JobCatalogTreeDto } from '@nuanyi/shared-kernel';
import {
  buildMiniappJobCatalogLeavesQuery,
  createInitialJobCatalogBrowseSelection,
  getJobCatalogLeaves,
  toJobCatalogLeafSelection,
} from '../src/adapters/miniapp-job-catalog-browser.ts';
import { toDto } from '../src/adapters/job-expectation-mapper.ts';

const tree: JobCatalogTreeDto = {
  categories: [
    {
      name: '服务业',
      categories: [
        { name: '客户服务', leaves: [{ id: 'leaf-customer-service', name: '客户服务专员' }] },
        { name: '餐饮服务', leaves: [{ id: 'leaf-food-service', name: '餐饮服务员' }] },
      ],
    },
  ],
};

const selection = createInitialJobCatalogBrowseSelection(tree);
assert.deepEqual(selection, { level1Name: '服务业', level2Name: '客户服务' });
assert.deepEqual(getJobCatalogLeaves(tree, selection!), [{ id: 'leaf-customer-service', name: '客户服务专员' }]);
assert.deepEqual(buildMiniappJobCatalogLeavesQuery('', selection!), {
  level1Name: '服务业',
  level2Name: '客户服务',
  page: 1,
  pageSize: 20,
});
assert.deepEqual(buildMiniappJobCatalogLeavesQuery(' 客服 ', selection!), { keyword: '客服', page: 1, pageSize: 20 });
assert.deepEqual(toJobCatalogLeafSelection({ id: 'leaf-customer-service', name: '客户服务专员' }, selection!), {
  id: 'leaf-customer-service',
  name: '客户服务专员',
  level1Name: '服务业',
  level2Name: '客户服务',
});
assert.deepEqual(toJobCatalogLeafSelection({ id: 'leaf-food-service', name: '餐饮服务员', level1Name: '服务业', level2Name: '餐饮服务' }), {
  id: 'leaf-food-service',
  name: '餐饮服务员',
  level1Name: '服务业',
  level2Name: '餐饮服务',
});
const selectedLeaf = toJobCatalogLeafSelection({ id: 'leaf-customer-service', name: '客户服务专员' }, selection!);
assert.equal(toDto({
  location: { provinceCode: '330000', provinceName: '浙江省', cityCode: '330100', cityName: '杭州市' },
  standardJobCode: selectedLeaf.id,
  standardJobName: selectedLeaf.name,
  jobCatalogPath: [selectedLeaf.level1Name, selectedLeaf.level2Name, selectedLeaf.name],
  salaryMin: 5000,
  salaryMax: 8000,
  industry: '',
}).jobCatalogLeafId, selectedLeaf.id, 'catalog selection must persist the stable leaf ID');

console.info('miniapp full job catalog adoption verification passed');
