import assert from 'node:assert/strict';
import {
  formatExpectationCity,
  formatExpectationSalary,
  toDto,
  toStoredExpectation,
} from '../src/adapters/job-expectation-mapper.ts';
import { __jobExpectationStoreTestSeams } from '../src/adapters/job-expectation-store.ts';
import { __miniappStandardJobCatalogTestSeams } from '../src/adapters/miniapp-standard-job-catalog-api.ts';

const location = {
  provinceCode: '330000',
  provinceName: '浙江省',
  cityCode: '330100',
  cityName: '杭州市',
};

const payload = toDto({
  location,
  standardJobCode: 'OCC-WY-001',
  standardJobName: '文员',
  salaryMin: 5000,
  salaryMax: 8000,
  industry: '互联网/软件/信息技术',
});

assert.deepEqual(payload, {
  provinceCode: '330000',
  provinceName: '浙江省',
  cityCode: '330100',
  cityName: '杭州市',
  standardJobCode: 'OCC-WY-001',
  salaryMin: 5000,
  salaryMax: 8000,
  industries: ['互联网/软件/信息技术'],
});
assert.equal('salaryExpectation' in payload, false, 'structured writes must not restore the legacy salary string');
assert.equal('cities' in payload, false, 'structured writes must not restore legacy city arrays');
assert.equal(formatExpectationCity(location), '浙江省·杭州市');
assert.equal(formatExpectationSalary(1000, 12000), '1000-12000元');

const stored = toStoredExpectation({
  expectationId: 'expectation-1',
  ...payload,
  standardJobName: '文员',
  industries: ['互联网/软件/信息技术'],
  isCurrent: true,
  createdAt: '2026-07-27T00:00:00.000Z',
});
assert.equal(stored.title, '文员');
assert.equal(stored.workCity, '浙江省·杭州市');
assert.equal(stored.salaryRange, '5000-8000元');

assert.throws(() => __jobExpectationStoreTestSeams.validateForm({
  location,
  standardJobCode: '',
  standardJobName: '',
  salaryMin: 5000,
  salaryMax: 8000,
  industry: '',
}), /工作城市和期望职位/, 'saving without a selected standard job must fail');
assert.deepEqual(
  __miniappStandardJobCatalogTestSeams.unwrapStandardJobCatalog({ success: true, data: { items: [{ code: 'OCC-WY-001', name: '文员', category: '文员' }] } }),
  { items: [{ code: 'OCC-WY-001', name: '文员', category: '文员' }] },
  'standard job picker must consume the API catalog response',
);

console.info('miniapp structured job expectation verification passed');
