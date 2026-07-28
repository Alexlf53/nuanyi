import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sortStoredExpectations } from '../src/adapters/job-expectation-mapper.ts';

const miniappRoot = fileURLToPath(new URL('..', import.meta.url));
const readMiniapp = (path: string) => readFileSync(join(miniappRoot, path), 'utf8');

const filtersSource = readMiniapp('src/components/jobs/JobHomeFilters.vue');
const controllerSource = readMiniapp('src/pages/jobs/useJobsHomeController.ts');
const expectationsPageSource = readMiniapp('src/subpackages/job/expectations.vue');
const expectationApiSource = readMiniapp('src/adapters/miniapp-job-expectation-api.ts');
const storeSource = readMiniapp('src/adapters/job-expectation-store.ts');
const querySource = readMiniapp('src/adapters/miniapp-job-list-query.ts');
const citySource = readMiniapp('src/subpackages/job/city.vue');
const sharedSource = readFileSync(join(miniappRoot, '..', '..', 'packages/shared-kernel/src/contracts/index.ts'), 'utf8');
const expectationContract = sharedSource.slice(sharedSource.indexOf('export interface MiniappJobExpectationDto'), sharedSource.indexOf('export interface MiniappJobExpectationsDto'));

assert.match(expectationApiSource, /MINIAPP_JOB_EXPECTATIONS_PATH = '.*miniapp\/job-expectations'/, 'home expectations must use the formal list API');
assert.match(expectationApiSource, /setCurrentMiniappJobExpectation[\s\S]*\/current[\s\S]*method: 'PUT'/, 'home expectation switching must use the formal current API');
assert.match(storeSource, /loadJobExpectations[\s\S]*syncApiItems/, 'expectation loading must read from the API seam');
assert.doesNotMatch(controllerSource, /expectationId.*page|fetchMiniappJobs|fallback jobs by expectation/i, 'home must not locally filter, sort, or fallback jobs by expectation');

assert.match(filtersSource, /expectations: JobHomeExpectationTab\[\]/, 'home filters must receive API-backed expectation tabs');
assert.match(filtersSource, /expectationState: 'loading' \| 'ready' \| 'empty' \| 'error'/, 'home filters must expose expectation loading/empty/error state');
assert.match(filtersSource, /@tap="emit\('selectExpectation', item\.id\)"/, 'expectation tabs must dispatch a real selection action');
assert.doesNotMatch(filtersSource, /\{\{ item\.title \}\}<text v-if="item\.workCity"/, 'expectation tabs must show the job title only');
assert.match(filtersSource, /uni\.navigateTo\(\{ url: '\/pages\/jobs\/expectations' \}\)/, 'add expectation icon must enter the existing real management flow');
assert.match(filtersSource, /重试加载求职期望/, 'expectation loading failure must expose retry');
assert.match(controllerSource, /职位接口暂不支持按期望筛选|职位筛选暂不支持按期望/, 'unsupported expectation filtering must keep an accurate stop line');
assert.match(controllerSource, /DEFAULT_JOB_HOME_QUERY[\s\S]*sort: 'latest'/, 'anonymous job preview must use public latest sorting');
assert.match(filtersSource, /hasMiniappSession[\s\S]*requireMiniappLogin/, 'recommended sorting must require a session before requesting protected API behavior');
assert.doesNotMatch(filtersSource, /border-bottom:\s*4rpx\s+solid[\s\S]*expectation-tab\.is-active/, 'expectation tabs must not render an active underline');
assert.match(citySource, /target === 'expectation'[\s\S]*selectionTarget/, 'expectation city selection must use the shared city page target');
assert.match(citySource, /selectionTarget === 'expectation'[\s\S]*grid-template-columns/, 'expectation city selection must render only province and city columns');
assert.match(expectationsPageSource, /job-expectation-city-selection-applied/, 'expectation form must receive city selection from the shared city page');
assert.doesNotMatch(expectationsPageSource, /field\.helperText|job-expectations-page__helper/, 'expectation form must not render redundant helper copy');
assert.doesNotMatch(expectationsPageSource, /其他感兴趣城市|interestedCities/, 'expectation form must not render the removed secondary city field');
assert.match(expectationsPageSource, /job-expectations-page__required[\s\S]*\*/, 'required expectation fields must use a red marker');

assert.match(controllerSource, /loadJobExpectations\(\)/, 'home controller must load current expectations from the API');
assert.match(controllerSource, /setCurrentJobExpectation\(expectationId\)/, 'home controller must switch current expectation through the API action');
assert.match(readMiniapp('src/adapters/job-expectation-actions.ts'), /setCurrentMiniappJobExpectation/, 'current switching must remain a formal API action');
assert.match(controllerSource, /expectationRequestVersion/, 'expectation requests must have a version seam');
assert.match(controllerSource, /requestVersion !== expectationRequestVersion\.value/, 'late expectation responses must not overwrite current state');
assert.match(expectationContract, /createdAt: string/, 'API DTO must expose the creation-time source');
assert.match(expectationContract, /provinceCode: string;[\s\S]*cityCode: string;[\s\S]*salaryMin: number;[\s\S]*salaryMax: number/, 'API DTO must expose structured location and salary fields');
assert.match(filtersSource, /selectedExpectationCity[\s\S]*workCity[\s\S]*query\.city/, 'city chip must follow the selected expectation city and retain an explicit query fallback');
assert.doesNotMatch(citySource, /restoreInitialCitySelection|for \(const province of provinceOptions/, 'city page must not scan every province to infer a city');
assert.match(readMiniapp('src/adapters/job-expectation-mapper.ts'), /createdAt: dto\.createdAt[\s\S]*sortStoredExpectations/, 'mapper must carry createdAt and expose the shared ordering function');
assert.match(storeSource, /sortStoredExpectations\(items\.map\(toStoredExpectation\)\)/, 'store API readback must use creation-time ordering');
assert.match(readMiniapp('src/adapters/job-expectation-actions.ts'), /sortStoredExpectations\(items\.map\(toStoredExpectation\)\)/, 'current action readback must use creation-time ordering');
assert.match(filtersSource, /scroll-view[\s\S]*scroll-into-view="activeExpectationTabId"/, 'expectation tabs must scroll to the selected item');
assert.match(filtersSource, /:id="`expectation-tab-\$\{item\.id\}`"/, 'expectation tabs must expose stable scroll targets');
assert.match(filtersSource, /height: 72rpx[\s\S]*white-space: nowrap/, 'expectation tabs must remain a single horizontal row');
assert.match(filtersSource, /\.job-home-filters__expectation-tab \{[\s\S]*display: inline-flex/, 'expectation tabs must scroll horizontally instead of stacking');
assert.match(controllerSource, /refreshJobs\('query'\)/, 'switching expectation must reset the jobs query through the page-1 refresh path');
assert.match(controllerSource, /page:\s*1[\s\S]*pageSize:\s*JOB_LIST_PAGE_SIZE/, 'query refresh must read the first server page');
assert.match(controllerSource, /已切换当前期望；职位接口暂不支持按期望筛选/, 'switch feedback must not claim unsupported filtered results');
assert.match(querySource, /keyword\?: string;[\s\S]*city\?: string;[\s\S]*experienceRequirement\?: string;[\s\S]*educationRequirement\?: string;/, 'job query contract must remain limited to formal API fields');
assert.doesNotMatch(querySource, /expectationId|expectedPosition|expectedCities/, 'job query must not invent an expectation filter field');

const unordered = [
  { id: 'b', title: 'B', workCity: '浙江省·杭州市', salaryRange: '5000-8000元', standardJobCode: 'OCC-WY-001', location: { provinceCode: '330000', provinceName: '浙江省', cityCode: '330100', cityName: '杭州市' }, salaryMin: 5000, salaryMax: 8000, industry: '不限', isCurrent: false, createdAt: '2026-07-01T00:00:00.000Z' },
  { id: 'c', title: 'C', workCity: '浙江省·杭州市', salaryRange: '5000-8000元', standardJobCode: 'OCC-WY-001', location: { provinceCode: '330000', provinceName: '浙江省', cityCode: '330100', cityName: '杭州市' }, salaryMin: 5000, salaryMax: 8000, industry: '不限', isCurrent: false, createdAt: '2026-07-02T00:00:00.000Z' },
  { id: 'a', title: 'A', workCity: '浙江省·杭州市', salaryRange: '5000-8000元', standardJobCode: 'OCC-WY-001', location: { provinceCode: '330000', provinceName: '浙江省', cityCode: '330100', cityName: '杭州市' }, salaryMin: 5000, salaryMax: 8000, industry: '不限', isCurrent: true, createdAt: '2026-07-01T00:00:00.000Z' },
];
assert.deepEqual(sortStoredExpectations(unordered).map((item) => item.id), ['a', 'b', 'c'], 'creation order must be ascending with id tie-breaker');

assert.match(expectationsPageSource, /options\?\.mode === 'add'/, 'management page must support the existing add flow entry');
assert.match(expectationsPageSource, /editorMode\.value === 'add'[\s\S]*prepareAdd\(\)/, 'add flow must open the real form after API readback');

console.info('miniapp job home expectation tab verification passed');
