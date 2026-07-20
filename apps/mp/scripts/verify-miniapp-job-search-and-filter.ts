import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const appRoot = resolve(import.meta.dirname, '..');

function readSource(relativePath: string) {
  return readFileSync(resolve(appRoot, relativePath), 'utf8');
}

const filtersSource = readSource('src/components/jobs/JobHomeFilters.vue');
const controllerSource = readSource('src/pages/jobs/useJobsHomeController.ts');
const adapterSource = readSource('src/adapters/job-adapter.ts');

assert.match(filtersSource, /v-model="draftQuery\.keyword"/, 'job home must accept a keyword query');
assert.match(filtersSource, /v-model="draftQuery\.city"/, 'job home must accept a city query');
assert.match(filtersSource, /resumeWorkYearsOptions[\s\S]*experienceOptions/, 'job home must constrain experience filters to the API contract');
assert.match(filtersSource, /resumeEducationOptions[\s\S]*educationOptions/, 'job home must constrain education filters to the API contract');
assert.match(filtersSource, /@change="selectExperience"/, 'job home must apply the selected experience filter');
assert.match(filtersSource, /@change="selectEducation"/, 'job home must apply the selected education filter');
assert.match(filtersSource, /emit\('apply', \{ \.\.\.draftQuery\.value \}\)/, 'job home filters must submit the selected query to its page controller');
assert.doesNotMatch(filtersSource, /搜索职位功能暂不可用|城市切换暂不可用|筛选暂不可用/, 'job home must not retain unavailable search or filter actions');

assert.match(controllerSource, /const activeQuery = ref<MiniappJobListQuery>\(\{\}\)/, 'jobs controller must keep one active API query');
assert.match(controllerSource, /function applyQuery\(query: MiniappJobListQuery\)/, 'jobs controller must expose a query apply action');
assert.match(controllerSource, /options\.source === 'query'[\s\S]*jobListRequestVersion\.value \+= 1/, 'a new query must invalidate an in-flight older request');
assert.match(controllerSource, /loadJobHomePageData\(\{[\s\S]*\.\.\.activeQuery\.value,[\s\S]*page: 1,[\s\S]*pageSize: JOB_LIST_PAGE_SIZE/, 'first-page loads must send active filters to the API');
assert.match(controllerSource, /loadJobHomePageData\(\{[\s\S]*\.\.\.activeQuery\.value,[\s\S]*page: homeData\.value\.page \+ 1,[\s\S]*pageSize: JOB_LIST_PAGE_SIZE/, 'load-more must keep the active server-side filters');
assert.doesNotMatch(controllerSource, /\.filter\(/, 'jobs controller must not locally filter API results');

assert.match(adapterSource, /loadJobHomePageData\(options: JobHomePageLoadOptions/, 'job adapter must keep a paged API seam');
assert.match(adapterSource, /keyword: options\.keyword,[\s\S]*city: options\.city,[\s\S]*experienceRequirement: options\.experienceRequirement,[\s\S]*educationRequirement: options\.educationRequirement/, 'job adapter must pass all search filters through to the API');

console.info('miniapp job search and filter verification passed');
