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
      id: 'job-customer-service-specialist',
      title: '客服专员',
      recommendationReasons: [
        { code: 'EXPECTED_JOB_CATEGORY', label: '岗位类别与期望方向一致' },
        { code: 'EXPECTED_CITY_EXACT', label: '工作城市符合期望' }
      ]
    },
    {
      id: 'job-product-manager',
      title: '产品经理',
      recommendationReasons: [{ code: 'EXPECTED_JOB_EXACT', label: '职位与期望岗位一致' }]
    },
    {
      id: 'job-java-engineer',
      title: 'Java 工程师',
      recommendationReasons: [{ code: 'EXPECTED_CITY_EXACT', label: '工作城市符合期望' }]
    }
  ],
  pagination: { page: 1, pageSize: 20, totalItems: 3, totalPages: 1 }
});

assert.deepEqual(mapped.items.map((job) => job.id), [
  'job-customer-service-specialist',
  'job-product-manager',
  'job-java-engineer'
]);
assert.deepEqual(mapped.items[0]?.recommendationReasons, ['岗位类别与期望方向一致', '工作城市符合期望']);
assert.deepEqual(mapped.items[1]?.recommendationReasons, ['职位与期望岗位一致']);

console.info('miniapp job home recommended sort verification passed');
