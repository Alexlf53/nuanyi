import assert from 'node:assert/strict';
import { buildMiniappJobListRequestData } from '../src/adapters/miniapp-job-list-query';
import { mapMiniappJobListPageResponse } from '../src/adapters/miniapp-job-mapper';

assert.deepEqual(buildMiniappJobListRequestData({ sort: 'recommended' }), {
  page: 1,
  pageSize: 20,
  sort: 'recommended'
});
assert.deepEqual(buildMiniappJobListRequestData({ sort: 'recommended', page: 3 }), {
  page: 3,
  pageSize: 20,
  sort: 'recommended'
});
const mapped = mapMiniappJobListPageResponse({
  items: [
    {
      id: 'job-product-manager',
      title: '产品经理',
      recommendationReasons: [
        { code: 'EXPECTED_JOB_EXACT_LEAF', label: '职位与期望岗位一致' },
        { code: 'EXPECTED_CITY_EXACT', label: '工作城市符合期望' }
      ],
      recommendationRelevance: 'exact_leaf'
    },
    {
      id: 'job-ecommerce-product-manager',
      title: '电商产品经理',
      recommendationReasons: [{ code: 'EXPECTED_JOB_SAME_LEVEL_2', label: '职位与期望同细分方向' }],
      recommendationRelevance: 'same_level_2'
    },
    {
      id: 'job-java-engineer',
      title: 'Java 工程师',
      recommendationReasons: [{ code: 'EXPECTED_CITY_EXACT', label: '工作城市符合期望' }],
      recommendationRelevance: 'unrelated'
    }
  ],
  pagination: { page: 1, pageSize: 20, totalItems: 3, totalPages: 1 }
});

assert.deepEqual(mapped.items.map((job) => job.id), [
  'job-product-manager',
  'job-ecommerce-product-manager',
  'job-java-engineer'
]);
assert.equal(mapped.items[0]?.recommendationRelevance, 'exact_leaf');
assert.deepEqual(mapped.items[0]?.recommendationReasons, ['职位与期望岗位一致', '工作城市符合期望']);
assert.equal(mapped.items[1]?.recommendationRelevance, 'same_level_2');
assert.deepEqual(mapped.items[1]?.recommendationReasons, ['职位与期望同细分方向']);
assert.equal(mapped.items[2]?.recommendationRelevance, 'unrelated');

console.info('miniapp job home recommended sort verification passed');
