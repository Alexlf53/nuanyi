import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  __miniappProfileJobExpectationTestSeams,
  type MiniappCurrentJobExpectationProfileDto
} from '../src/adapters/miniapp-preference-api.ts';
import {
  __jobExpectationStoreTestSeams,
  loadJobExpectations,
  saveStoredJobExpectation
} from '../src/adapters/job-expectation-store.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(root, path), 'utf8');

const preferenceApiSource = readSource('src/adapters/miniapp-preference-api.ts');
const storeSource = readSource('src/adapters/job-expectation-store.ts');
const pageSource = readSource('src/pages/jobs/expectations.vue');

assert.match(
  preferenceApiSource,
  /export interface MiniappCurrentJobExpectationProfileDto \{[\s\S]*expectedPosition: string;[\s\S]*expectedCities: string\[\];[\s\S]*expectedSalary\?: string;[\s\S]*salaryMode\?: 'range' \| 'negotiable';[\s\S]*jobSeekingStatus\?: string;/,
  'profile job expectation API seam must model the real profile DTO fields'
);
assert.match(
  preferenceApiSource,
  /fetchMiniappProfileJobExpectation\(\)[\s\S]*MiniappApiEnvelope<MiniappCurrentJobExpectationProfileDto> \| MiniappCurrentJobExpectationProfileDto/,
  'profile job expectation GET must stop parsing the response as ResumeJobExpectationDto'
);
assert.match(
  preferenceApiSource,
  /saveMiniappProfileJobExpectation\(data: SaveMiniappJobExpectationSegmentRequestDto\)/,
  'profile job expectation PUT must stop sending the old resume expectation DTO'
);
assert.match(
  storeSource,
  /fetchMiniappProfileJobExpectation[\s\S]*saveMiniappProfileJobExpectation/,
  'job expectation store must read and save the current expectation through the profile route'
);
assert.doesNotMatch(
  storeSource,
  /fetchMiniappJobExpectations|createMiniappJobExpectation|updateMiniappJobExpectation|deleteMiniappJobExpectation/,
  'job expectation store stop line must not call unsupported list\/create\/update\/delete expectation routes'
);
assert.doesNotMatch(
  storeSource,
  /toStoredExpectation\(|toDto\(|storedToDto\(/,
  'job expectation store must not reuse the old resume expectation DTO mapper for the profile route'
);
assert.match(
  storeSource,
  /expectedPosition|expectedCities|expectedSalary|salaryMode|jobSeekingStatus/,
  'job expectation store must map the real profile DTO fields when generating the current expectation view model'
);
assert.match(
  pageSource,
  /import RuntimeState from '\@\/components\/RuntimeState\.vue'/,
  'job expectations page must reuse the shared RuntimeState component for profile read loading and error feedback'
);
assert.match(
  pageSource,
  /const runtimeCopy = ref<RuntimeStateCopy \| undefined>\(\{[\s\S]*state: 'loading'[\s\S]*正在加载求职期望[\s\S]*正在同步你当前的求职期望，请稍候。/,
  'job expectations page must start in a formal loading state before the profile GET succeeds'
);
assert.match(
  pageSource,
  /try \{[\s\S]*await loadJobExpectations\(\)[\s\S]*runtimeCopy\.value = undefined[\s\S]*\} catch \(error\) \{[\s\S]*state: 'error'[\s\S]*求职期望暂不可用[\s\S]*actionText: '重试'/,
  'job expectations page must show a formal error state with retry when the profile GET fails'
);
assert.match(
  pageSource,
  /<RuntimeState v-if="runtimeCopy" :copy="runtimeCopy" @action="retryRuntime" \/>[\s\S]*<template v-else>/,
  'job expectations page must gate expectation management content behind explicit runtime loading and error state handling'
);

const storage = new Map<string, unknown>();
const originalUni = globalThis.uni;
globalThis.uni = {
  getStorageSync(key: string) {
    return storage.get(key);
  },
  setStorageSync(key: string, value: unknown) {
    storage.set(key, value);
  },
  removeStorageSync(key: string) {
    storage.delete(key);
  }
} as typeof uni;

storage.set('nuanyi-miniapp-session', {
  userId: 'candidate-profile',
  token: 'token-profile'
});

assert.deepEqual(
  __miniappProfileJobExpectationTestSeams.createMiniappProfileJobExpectationPayload({
    expectedPosition: ' 数据标注员 ',
    expectedCities: [' 杭州市 ', ' 绍兴市 '],
    expectedSalary: ' 6000-8000 ',
    salaryMode: 'range',
    jobSeekingStatus: ' actively_looking '
  }),
  {
    expectedPosition: '数据标注员',
    expectedCities: ['杭州市', '绍兴市'],
    expectedSalary: '6000-8000',
    salaryMode: 'range',
    jobSeekingStatus: 'actively_looking'
  },
  'profile PUT payload must use the real expectedPosition/expectedCities/expectedSalary fields instead of old title/cities/salaryExpectation keys'
);

const originalFetch = __jobExpectationStoreTestSeams.profileJobExpectationApiSeam.fetch;
const originalSave = __jobExpectationStoreTestSeams.profileJobExpectationApiSeam.save;

let currentProfile: MiniappCurrentJobExpectationProfileDto = {
  expectationId: 'exp-current',
  expectedPosition: '数据标注员',
  expectedCities: ['杭州市', '绍兴市'],
  expectedSalary: '6000-8000',
  salaryMode: 'range',
  jobSeekingStatus: 'actively_looking'
};
let savedPayload: unknown;

__jobExpectationStoreTestSeams.profileJobExpectationApiSeam.fetch = async () => currentProfile;
__jobExpectationStoreTestSeams.profileJobExpectationApiSeam.save = async (payload) => {
  savedPayload = payload;
  currentProfile = {
    expectationId: 'exp-current',
    expectedPosition: payload.expectedPosition ?? currentProfile.expectedPosition,
    expectedCities: payload.expectedCities ?? currentProfile.expectedCities,
    expectedSalary: payload.salaryMode === 'negotiable' ? undefined : payload.expectedSalary,
    salaryMode: payload.salaryMode,
    jobSeekingStatus: payload.jobSeekingStatus ?? currentProfile.jobSeekingStatus
  };
  return currentProfile;
};

assert.deepEqual(
  await loadJobExpectations(),
  [{
    id: 'exp-current',
    title: '数据标注员',
    workCity: '杭州市',
    salaryRange: '6000-8000',
    industry: '不限',
    isCurrent: true,
    otherCities: ['绍兴市']
  }],
  'profile GET readback must build the current expectation page model from expectedPosition/expectedCities/expectedSalary fields'
);

assert.deepEqual(
  await saveStoredJobExpectation({
    workCity: '杭州市',
    jobTitle: '资料维护客服',
    interestedCities: '绍兴市、宁波市',
    salaryRange: '面议',
    industry: '不限'
  }, 'exp-current'),
  [{
    id: 'exp-current',
    title: '资料维护客服',
    workCity: '杭州市',
    salaryRange: '面议',
    industry: '不限',
    isCurrent: true,
    otherCities: ['绍兴市', '宁波市']
  }],
  'profile PUT save and reread must stay on the real profile DTO fields'
);

assert.deepEqual(
  savedPayload,
  {
    expectedPosition: '资料维护客服',
    expectedCities: ['杭州市', '绍兴市', '宁波市'],
    expectedSalary: undefined,
    salaryMode: 'negotiable',
    jobSeekingStatus: 'actively_looking'
  },
  'profile PUT save must not leak old title/cities/salaryExpectation keys into the request payload'
);

__jobExpectationStoreTestSeams.profileJobExpectationApiSeam.fetch = async () => {
  throw new Error('求职期望加载失败');
};
storage.set('ny-miniapp-job-expectations:candidate-profile', [{
  id: 'local-exp',
  title: '旧本地期望',
  workCity: '本地城市',
  salaryRange: '5000-7000',
  industry: '本地行业',
  isCurrent: true,
  otherCities: []
}]);

await assert.rejects(
  () => loadJobExpectations(),
  /求职期望加载失败/,
  'profile GET failure must surface the formal read error instead of falling back to cached local expectations as successful data'
);

__jobExpectationStoreTestSeams.profileJobExpectationApiSeam.fetch = originalFetch;
__jobExpectationStoreTestSeams.profileJobExpectationApiSeam.save = originalSave;
globalThis.uni = originalUni;

console.info('miniapp preference profile contract verification passed');
