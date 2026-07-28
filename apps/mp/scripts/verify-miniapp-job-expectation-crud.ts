import assert from 'node:assert/strict';
import {
  __jobExpectationStoreTestSeams,
  loadJobExpectations,
  removeStoredJobExpectation,
  saveStoredJobExpectation,
} from '../src/adapters/job-expectation-store.ts';
import { __jobExpectationActionTestSeams, setCurrentJobExpectation } from '../src/adapters/job-expectation-actions.ts';
import type { MiniappJobExpectationDto } from '@nuanyi/shared-kernel';

const originalUni = globalThis.uni;
const storage = new Map<string, unknown>();
globalThis.uni = {
  getStorageSync(key: string) { return storage.get(key); },
  setStorageSync(key: string, value: unknown) { storage.set(key, value); },
  removeStorageSync(key: string) { storage.delete(key); },
} as typeof uni;
storage.set('nuanyi-miniapp-session', { userId: 'candidate-crud', token: 'token-crud' });

const hangzhou = { provinceCode: '330000', provinceName: '浙江省', cityCode: '330100', cityName: '杭州市' };
const ningbo = { provinceCode: '330000', provinceName: '浙江省', cityCode: '330200', cityName: '宁波市' };
let apiItems: MiniappJobExpectationDto[] = [
  { expectationId: 'expectation-1', ...hangzhou, jobCatalogLeafId: 'leaf-office-clerk', jobCatalogLeafName: '文员', jobCatalogPath: ['行政', '文职', '文员'], salaryMin: 5000, salaryMax: 8000, industries: ['互联网'], isCurrent: true, createdAt: '2026-07-01T00:00:00.000Z' },
  { expectationId: 'expectation-2', ...ningbo, jobCatalogLeafId: 'leaf-customer-service', jobCatalogLeafName: '售后客服专员', jobCatalogPath: ['服务业', '客户服务', '售后客服专员'], salaryMin: 6000, salaryMax: 9000, industries: ['服务业'], isCurrent: false, createdAt: '2026-07-02T00:00:00.000Z' },
];

const api = __jobExpectationStoreTestSeams.jobExpectationsApiSeam;
const originalApi = { ...api };
const actionApi = __jobExpectationActionTestSeams.jobExpectationActionApiSeam;
const originalActionApi = { ...actionApi };
api.fetch = async () => [...apiItems].reverse();
api.create = async (payload) => {
  assert.equal(payload.jobCatalogLeafId, 'leaf-operations-specialist', 'save must write the selected catalog leaf ID');
  apiItems = [...apiItems, {
    expectationId: 'expectation-3',
    ...payload,
    jobCatalogLeafName: '运营专员',
    jobCatalogPath: ['运营', '内容运营', '运营专员'],
    isCurrent: false,
    createdAt: '2026-07-03T00:00:00.000Z',
  }];
  return apiItems;
};
api.update = async (expectationId, payload) => {
  apiItems = apiItems.map((item) => item.expectationId === expectationId ? { ...item, ...payload } : item);
  return apiItems;
};
api.remove = async (expectationId) => {
  apiItems = apiItems.filter((item) => item.expectationId !== expectationId);
  return apiItems;
};
actionApi.setCurrent = async (expectationId) => {
  apiItems = apiItems.map((item) => ({ ...item, isCurrent: item.expectationId === expectationId }));
  return apiItems;
};

assert.deepEqual((await loadJobExpectations()).map((item) => item.id), ['expectation-1', 'expectation-2'], 'API readback must retain creation ordering');
assert.equal((await loadJobExpectations())[0]?.workCity, '浙江省·杭州市', 'read-only city must use province and city names');

const created = await saveStoredJobExpectation({
  location: ningbo,
  standardJobCode: 'leaf-operations-specialist',
  standardJobName: '运营专员',
  salaryMin: 7000,
  salaryMax: 9000,
  industry: '互联网',
}, undefined, ['互联网', '服务业']);
assert.equal(created.length, 3, 'create must use API readback');
assert.equal(apiItems[2]?.salaryMax, 9000, 'create must send numeric salary boundaries');
assert.deepEqual(created[2]?.jobCatalogPath, ['运营', '内容运营', '运营专员'], 'readback must retain the API catalog path');

await assert.rejects(() => saveStoredJobExpectation({
  location: ningbo,
  standardJobCode: 'leaf-operations-specialist',
  standardJobName: '运营专员',
  salaryMin: 9000,
  salaryMax: 9000,
  industry: '互联网',
}, undefined, ['互联网']), /最低薪资必须小于最高薪资/, 'save must retain the strict salary boundary');

const current = await setCurrentJobExpectation('expectation-2');
assert.equal(current.find((item) => item.id === 'expectation-2')?.isCurrent, true, 'current switching must consume API readback');
const removed = await removeStoredJobExpectation('expectation-1');
assert.equal(removed.some((item) => item.id === 'expectation-1'), false, 'delete must use API readback');

Object.assign(api, originalApi);
Object.assign(actionApi, originalActionApi);
globalThis.uni = originalUni;
console.info('miniapp job expectation CRUD verification passed');
