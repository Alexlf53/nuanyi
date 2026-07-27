import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  __jobExpectationStoreTestSeams,
  loadJobExpectations,
  removeStoredJobExpectation,
  saveStoredJobExpectation,
} from '../src/adapters/job-expectation-store.ts';
import { __jobExpectationActionTestSeams, setCurrentJobExpectation } from '../src/adapters/job-expectation-actions.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(root, path), 'utf8');
const apiSource = readSource('src/adapters/miniapp-preference-api.ts');
const storeSource = readSource('src/adapters/job-expectation-store.ts');
const pageSource = readSource('src/pages/jobs/expectations.vue');
const homeFiltersSource = readSource('src/components/jobs/JobHomeFilters.vue');

assert.match(apiSource, /fetchMiniappJobExpectations[\s\S]*MINIAPP_JOB_EXPECTATIONS_PATH/, 'list must use the miniapp job expectations API');
assert.match(apiSource, /setCurrentMiniappJobExpectation[\s\S]*\/current[\s\S]*method: 'PUT'/, 'set current must use the API current endpoint');
assert.match(storeSource, /fetchMiniappJobExpectations[\s\S]*createMiniappJobExpectation[\s\S]*updateMiniappJobExpectation[\s\S]*deleteMiniappJobExpectation/, 'store must route list/create/update/delete through the API seam');
assert.match(readSource('src/adapters/job-expectation-actions.ts'), /setCurrentMiniappJobExpectation[\s\S]*setCurrentJobExpectation/, 'current switching must use a separate action seam');
assert.doesNotMatch(storeSource, /fetchMiniappProfileJobExpectation|saveMiniappProfileJobExpectation|shouldUseLocalFallback/, 'store must not fall back to the profile route or local success data');
assert.match(pageSource, /operationError[\s\S]*role="alert"/, 'page must expose API mutation failures as a readable error state');
assert.match(pageSource, /editorMode = ref<'list' \| 'add' \| 'edit'>\('list'\)/, 'expectation page must default to list mode');
assert.match(pageSource, /editorMode\.value === 'list'[\s\S]*startAdd[\s\S]*navigateTo\(\{ url: '\/pages\/jobs\/expectations\?mode=add'/, 'new expectation must open a separate editor route from the list');
assert.match(pageSource, /v-if="editorMode === 'list'"[\s\S]*<template v-else>/, 'list and editor must not render on the same default view');
assert.match(pageSource, /job-expectations-page__count[\s\S]*viewModel\.countText/, 'list view must show the created expectation count');
assert.doesNotMatch(pageSource, /当前使用|备选|item\.tagText/, 'list view must not show expectation status tags');
assert.match(homeFiltersSource, /aria-label="新增职位期望"[\s\S]*openExpectations/, 'home expectation entry must open the list first');
assert.doesNotMatch(homeFiltersSource, /openExpectations\(['"]add['"]\)|mode=add/, 'home expectation entry must not bypass the list');
assert.match(pageSource, /job-expectations-page__edit-arrow/, 'expectation list edit action must be an arrow affordance');
assert.doesNotMatch(pageSource, /setCurrentAction|makeCurrent|设为当前/, 'expectation UI must not expose current-selection actions');
assert.match(pageSource, /editorMode === 'edit'[\s\S]*删除当前期望/, 'edit view must expose delete action');
assert.match(storeSource, /id: 'salaryMin'[\s\S]*id: 'salaryMax'/, 'expectation form must expose separate minimum and maximum salary fields');
assert.match(pageSource, /isSalaryField\(field\.id\)[\s\S]*mode="selector"[\s\S]*salaryPickerOptions/, 'expectation editor must render salary fields with controlled pickers');

const originalUni = globalThis.uni;
const storage = new Map<string, unknown>();

globalThis.uni = {
  getStorageSync(key: string) {
    return storage.get(key);
  },
  setStorageSync(key: string, value: unknown) {
    storage.set(key, value);
  },
  removeStorageSync(key: string) {
    storage.delete(key);
  },
} as typeof uni;

storage.set('nuanyi-miniapp-session', { userId: 'candidate-crud', token: 'token-crud' });

let apiItems = [
  { expectationId: 'expectation-1', title: '数据标注员', cities: ['杭州市'], salaryExpectation: '6000-8000', industries: ['互联网'], isCurrent: true, createdAt: '2026-07-01T00:00:00.000Z' },
  { expectationId: 'expectation-2', title: '客服专员', cities: ['绍兴市'], salaryExpectation: '5000-7000', industries: ['服务业'], isCurrent: false, createdAt: '2026-07-02T00:00:00.000Z' },
];

const api = __jobExpectationStoreTestSeams.jobExpectationsApiSeam;
const originalApi = { ...api };
const actionApi = __jobExpectationActionTestSeams.jobExpectationActionApiSeam;
const originalActionApi = { ...actionApi };
const allowedIndustries = ['互联网', '服务业'];

api.fetch = async () => [...apiItems].reverse();
api.create = async (payload) => {
  apiItems = [...apiItems, { expectationId: 'expectation-3', ...payload, isCurrent: false, createdAt: '2026-07-03T00:00:00.000Z' }];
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

assert.equal((await loadJobExpectations()).length, 2, 'list must read all expectation rows from the API');
assert.deepEqual((await loadJobExpectations()).map((item) => item.id), ['expectation-1', 'expectation-2'], 'list readback must sort by createdAt ascending');
assert.equal((await loadJobExpectations())[1]?.isCurrent, false, 'current state must preserve the API isCurrent field');

const created = await saveStoredJobExpectation({
  workCity: '宁波市', jobTitle: '运营专员', salaryMin: '7k', salaryMax: '9k', industry: '互联网',
}, undefined, allowedIndustries);
assert.equal(created.length, 3, 'create must use the API list returned after persistence');
assert.equal(created.find((item) => item.id === 'expectation-3')?.salaryRange, '7k-9k', 'minimum and maximum picker values must persist as the API salary range');

const updated = await saveStoredJobExpectation({
  workCity: '绍兴市', jobTitle: '客服主管', salaryMin: '8k', salaryMax: '10k', industry: '服务业',
}, 'expectation-2', allowedIndustries);
assert.equal(updated.find((item) => item.id === 'expectation-2')?.title, '客服主管', 'edit must use the API readback');

const current = await setCurrentJobExpectation('expectation-2');
assert.equal(current.find((item) => item.id === 'expectation-2')?.isCurrent, true, 'set current must use the API current endpoint readback');

const removed = await removeStoredJobExpectation('expectation-1');
assert.equal(removed.some((item) => item.id === 'expectation-1'), false, 'delete must use the API list returned after deletion');

storage.set('ny-miniapp-job-expectations:candidate-crud', [{ id: 'cached', title: '本地缓存', workCity: '本地', salaryRange: '1-2k', industry: '本地', isCurrent: true, otherCities: [] }]);
api.fetch = async () => {
  throw new Error('求职期望加载失败');
};
await assert.rejects(() => loadJobExpectations(), /求职期望加载失败/, 'API list failure must not present cached expectations as successful data');

Object.assign(api, originalApi);
Object.assign(actionApi, originalActionApi);
globalThis.uni = originalUni;

console.info('miniapp job expectation CRUD verification passed');
