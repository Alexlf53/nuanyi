import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const appRoot = resolve(import.meta.dirname, '..');

function readSource(relativePath: string) {
  return readFileSync(resolve(appRoot, relativePath), 'utf8');
}

const filtersSource = readSource('src/components/jobs/JobHomeFilters.vue');
const advancedFiltersSource = readSource('src/subpackages/job/filters.vue');
const searchPageSource = readSource('src/subpackages/job/search.vue');
const controllerSource = readSource('src/pages/jobs/useJobSearchController.ts');
const adapterSource = readSource('src/adapters/job-adapter.ts');

assert.match(filtersSource, /@tap="openSearchPage"/, 'job home must enter the independent search page');
assert.match(searchPageSource, /v-model="inputKeyword"/, 'search page must own the keyword input');
assert.match(searchPageSource, /@tap="clearSearch"/, 'search page must expose keyword clearing');
assert.match(searchPageSource, /@tap="submitSearch"|@confirm="submitSearch"/, 'search page must submit the keyword');
assert.match(advancedFiltersSource, /resumeWorkYearsOptions/, 'advanced filter page must consume the shared experience options');
assert.match(advancedFiltersSource, /resumeEducationOptions/, 'advanced filter page must consume the shared education options');
for (const field of ['salaryRange', 'companyNature', 'companySize', 'disabilityType', 'disabilityLevel']) {
  assert.match(advancedFiltersSource, new RegExp(`${field}: ${field}\\.value`), `${field} must be submitted by the advanced filter page`);
}
assert.doesNotMatch(filtersSource, /搜索职位（搜索页待接入）|搜索职位功能暂不可用/, 'job home must not retain the old unavailable search action');

assert.match(controllerSource, /function submitSearch\(\)/, 'search controller must expose a submit action');
assert.match(controllerSource, /function clearSearch\(\)/, 'search controller must expose a clear action');
assert.match(controllerSource, /keyword: normalizedKeyword \|\| undefined[\s\S]*page: 1[\s\S]*pageSize: JOB_LIST_PAGE_SIZE/, 'search must send keyword and page one to the API');
assert.match(controllerSource, /keyword: keyword\.value \|\| undefined[\s\S]*page: homeData\.value\.page \+ 1[\s\S]*pageSize: JOB_LIST_PAGE_SIZE/, 'search load-more must keep the server keyword');
assert.match(controllerSource, /requestVersion[\s\S]*currentVersion !== requestVersion\.value/, 'search requests must invalidate late responses');
assert.match(searchPageSource, /RuntimeState|JobListSection/, 'search page must expose formal runtime/list states');
assert.doesNotMatch(controllerSource, /\.filter\(/, 'jobs controller must not locally filter API results');
assert.doesNotMatch(controllerSource, /fallback|fixture|mock/i, 'search controller must not add fallback or mock success');

assert.match(adapterSource, /loadJobHomePageData\(options: JobHomePageLoadOptions/, 'job adapter must keep a paged API seam');
assert.match(adapterSource, /keyword: options\.keyword,[\s\S]*city: options\.city,[\s\S]*experienceRequirement: options\.experienceRequirement,[\s\S]*educationRequirement: options\.educationRequirement/, 'job adapter must pass all search filters through to the API');

console.info('miniapp job search and filter verification passed');
