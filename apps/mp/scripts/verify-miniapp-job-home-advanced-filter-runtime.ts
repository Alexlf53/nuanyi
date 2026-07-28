import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildMiniappJobListRequestData } from '../src/adapters/miniapp-job-list-query.ts';
import { parseJobFilterRouteQuery } from '../src/pages/jobs/job-filter-route-query.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path: string) => readFileSync(join(root, path), 'utf8');
const querySource = read('src/adapters/miniapp-job-list-query.ts');
const filterSource = read('src/subpackages/job/filters.vue');
const routeSource = read('src/pages/jobs/job-filter-route-query.ts');
const homeSource = read('src/components/jobs/JobHomeFilters.vue');
const indexSource = read('src/pages/jobs/index.vue');
const controllerSource = read('src/pages/jobs/useJobsHomeController.ts');
const adapterSource = read('src/adapters/job-adapter.ts');

const fields = ['salaryRange', 'companyNature', 'companySize', 'disabilityType', 'disabilityLevel', 'experienceRequirement', 'educationRequirement'];
for (const field of fields) {
  assert.match(querySource, new RegExp(`${field}\\?: string`), `query must model ${field}`);
  assert.match(filterSource, new RegExp(`${field}`), `filter page must own ${field}`);
  assert.match(homeSource, new RegExp(`${field}`), `home filter entry must preserve ${field}`);
  assert.match(indexSource, new RegExp(`${field}`), `home event handler must apply ${field}`);
}

const query = buildMiniappJobListRequestData({
  page: 2,
  pageSize: 20,
  keyword: '客服',
  city: '杭州市',
  sort: 'latest',
  salaryRange: '3K-5K',
  companyNature: '私营',
  companySize: '20-99人',
  disabilityType: '肢体残疾',
  disabilityLevel: '3级及以下',
  experienceRequirement: '1-3年',
  educationRequirement: '本科',
});
assert.deepEqual(query, {
  page: 2,
  pageSize: 20,
  keyword: '客服',
  city: '杭州市',
  sort: 'latest',
  salaryRange: '3K-5K',
  companyNature: '私营',
  companySize: '20-99人',
  disabilityType: '肢体残疾',
  disabilityLevel: '3级及以下',
  experienceRequirement: '1-3年',
  educationRequirement: '本科',
});

const encoded = encodeURIComponent(JSON.stringify({ ...query, page: undefined, pageSize: undefined, sort: undefined, keyword: undefined, city: undefined }));
assert.deepEqual(parseJobFilterRouteQuery(encoded), {
  salaryRange: '3K-5K',
  companyNature: '私营',
  companySize: '20-99人',
  disabilityType: '肢体残疾',
  disabilityLevel: '3级及以下',
  experienceRequirement: '1-3年',
  educationRequirement: '本科',
});
assert.deepEqual(parseJobFilterRouteQuery('%E0%A4%A'), {}, 'malformed route query must stay empty');

assert.match(filterSource, /salaryRange\.value = undefined[\s\S]*companyNature\.value = undefined[\s\S]*disabilityLevel\.value = undefined/, 'reset must clear every supported filter draft');
assert.match(controllerSource, /page: 1,[\s\S]*pageSize: JOB_LIST_PAGE_SIZE/, 'apply/reset must refresh from page one');
assert.match(controllerSource, /loadJobHomePageData\(\{[\s\S]*\.\.\.activeQuery\.value[\s\S]*page: homeData\.value\.page \+ 1/, 'load more must retain all active filter conditions');
assert.match(adapterSource, /totalItems: result\.pagination\.totalItems/, 'adapter must retain server total as the source of truth');
assert.doesNotMatch(controllerSource, /\.filter\(|sort\(/, 'controller must not locally filter or reorder job results');
assert.doesNotMatch(querySource, /fallback|fixture|mock/i, 'query adapter must not add fallback data');

console.info('miniapp job home advanced filter runtime verification passed');
