import assert from 'node:assert/strict';
import {
  formatExpectationCity,
  formatExpectationSalary,
  toDto,
  toStoredExpectation,
} from '../src/adapters/job-expectation-mapper.ts';
import { __jobExpectationStoreTestSeams } from '../src/adapters/job-expectation-store.ts';

const location = {
  provinceCode: '330000',
  provinceName: '浙江省',
  cityCode: '330100',
  cityName: '杭州市',
};

const payload = toDto({
  location,
  standardJobCode: 'leaf-office-clerk',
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
  jobCatalogLeafId: 'leaf-office-clerk',
  salaryMin: 5000,
  salaryMax: 8000,
  industries: ['互联网/软件/信息技术'],
});
assert.equal('salaryExpectation' in payload, false, 'structured writes must not restore the legacy salary string');
assert.equal('standardJobCode' in payload, false, 'writes must use the formal catalog leaf ID');
assert.equal(formatExpectationCity(location), '杭州市');
assert.equal(formatExpectationCity({ ...location, provinceName: '天津市', cityCode: '120100', cityName: '市辖区' }), '天津市');
assert.equal(formatExpectationSalary(1000, 12000), '1000-12000元');

const stored = toStoredExpectation({
  expectationId: 'expectation-1',
  ...payload,
  jobCatalogLeafName: '文员',
  jobCatalogPath: ['行政', '文职', '文员'],
  industries: ['互联网/软件/信息技术'],
  isCurrent: true,
  createdAt: '2026-07-27T00:00:00.000Z',
});
assert.equal(stored.title, '文员');
assert.equal(stored.workCity, '杭州市');
assert.equal(stored.salaryRange, '5000-8000元');
assert.deepEqual(stored.jobCatalogPath, ['行政', '文职', '文员']);
assert.deepEqual(__jobExpectationStoreTestSeams.createExpectationListItem(stored), {
  ...stored,
  listTitle: '杭州市｜文员',
  listMeta: '5000-8000元｜互联网/软件/信息技术',
  editAction: { text: '编辑', disabled: false, unavailableText: '' },
});

const municipality = toStoredExpectation({
  expectationId: 'expectation-2',
  ...payload,
  provinceCode: '110000',
  provinceName: '北京市',
  cityCode: '110100',
  cityName: '市辖区',
  jobCatalogLeafName: '客服专员',
  jobCatalogPath: ['客户服务', '客服', '客服专员'],
  industries: [],
  isCurrent: false,
  createdAt: '2026-07-27T01:00:00.000Z',
});
assert.equal(municipality.workCity, '北京市');
assert.equal(__jobExpectationStoreTestSeams.createExpectationListItem(municipality).listTitle, '北京市｜客服专员');

assert.throws(() => __jobExpectationStoreTestSeams.validateForm({
  location,
  standardJobCode: '',
  standardJobName: '',
  salaryMin: 5000,
  salaryMax: 8000,
  industry: '',
}), /工作城市和期望职位/, 'saving without a selected standard job must fail');
console.info('miniapp structured job expectation verification passed');
