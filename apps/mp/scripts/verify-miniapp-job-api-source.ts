import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));

function readSource(path: string) {
  return readFileSync(join(projectRoot, path), 'utf8');
}

const configSource = readSource('src/adapters/mp-config.ts');
const adapterSource = readSource('src/adapters/job-adapter.ts');
const fixtureIndexSource = readSource('src/adapters/mp-fixture.ts');
const jobApiSource = readSource('src/adapters/miniapp-job-api.ts');
const jobMapperSource = readSource('src/adapters/miniapp-job-mapper.ts');
const jobRuntimeFixtureSource = readSource('src/adapters/fixtures/job-flow.fixture.ts');
const jobListSectionSource = readSource('src/components/jobs/JobListSection.vue');
const jobCardSource = readSource('src/components/JobCard.vue');
const jobListSource = readSource('src/pages/jobs/index.vue');
const jobDetailSource = readSource('src/pages/jobs/detail.vue');
const pagesSource = [
  jobListSource,
  jobDetailSource,
  readSource('src/pages/applications/check.vue')
].join('\n');

assert.match(
  configSource,
  /value\s*===\s*['"]mock['"]\s*\?\s*['"]mock['"]\s*:\s*['"]api['"]/,
  'job data source must default to api unless explicit mock is requested'
);
assert.match(
  configSource,
  /VITE_MP_API_BASE_URL\s*\?\?\s*['"]http:\/\/127\.0\.0\.1:3001['"]/,
  'miniapp preview must default to the local API base URL instead of a relative request path'
);

assert.equal(
  existsSync(join(projectRoot, 'src/adapters/fixtures/jobs.fixture.ts')),
  false,
  'local job fixture file should not remain after API is available'
);

assert.doesNotMatch(fixtureIndexSource, /jobs\.fixture/, 'mp-fixture must not export local job fixture data');
assert.doesNotMatch(adapterSource, /\bjobs\b/, 'job adapter must not import or read local job fixture jobs');
assert.doesNotMatch(adapterSource, /publishedJobs/, 'job adapter must not keep a local publishedJobs fallback');
assert.doesNotMatch(adapterSource, /filterPublishedJobs|publicationState\s*===\s*['"]published['"]/, 'job adapter must not re-filter API-mapped jobs with a page-local publication state rule');
assert.match(jobApiSource, /fetchMiniappJobs[\s\S]*path:\s*['"]\/api\/v1\/miniapp\/jobs['"][\s\S]*errorTitle:\s*['"]职位加载失败['"]/, 'job list seam must read published jobs from the miniapp jobs API with safe error copy');
assert.match(jobApiSource, /fetchMiniappJobDetail[\s\S]*path:\s*`\/api\/v1\/miniapp\/jobs\/\$\{encodeURIComponent\(jobId\)\}`[\s\S]*errorTitle:\s*['"]职位详情加载失败['"]/, 'job detail seam must read published job detail from the miniapp jobs API with safe error copy');
assert.match(jobMapperSource, /mapMiniappJobListResponse[\s\S]*extractItems\(response\)\.filter\(isPublished\)\.map\(mapMiniappJob\)/, 'published job filtering must stay inside the API mapper instead of page-local logic');
assert.match(jobMapperSource, /statusText:\s*['"]已上架，可投递['"]/, 'published-job status copy must stay in the API mapper view model');
assert.match(adapterSource, /items:\s*jobItems/, 'job adapter must trust miniapp job mapper output as the displayable job list');
assert.doesNotMatch(adapterSource, /catch\s*\{[^}]*getJobHomeData\s*\(/s, 'job list API failure must not fallback to local job data');
assert.doesNotMatch(adapterSource, /catch\s*\{[^}]*createJobHomeData\s*\(\s*emptyJobItems\s*\)/s, 'job list API failure must not be converted into the normal empty job state');
assert.match(pagesSource, /catch\s*\{[\s\S]*setRuntimeState\(['"]error['"]\)/, 'job list page must expose API load failures as the error runtime state');
assert.match(jobListSource, /async function refreshJobs\(\)/, 'job list page must keep a reusable refresh function for initial load and retry');
assert.match(jobListSectionSource, /<RuntimeState v-if="runtimeCopy"[\s\S]*<JobCard v-for="job in jobs" v-else/, 'job list section must render runtime state instead of job cards when API empty or error state is active');
assert.doesNotMatch(jobRuntimeFixtureSource, /error:[\s\S]{0,160}(已上架|已发布|可投递成功|真实职位)/, 'job list error runtime copy must not claim published or successful jobs when the API load fails');
assert.doesNotMatch(adapterSource, /catch\s*\{[^}]*getJobDetail\s*\(/s, 'job detail API failure must not fallback to local job data');
assert.doesNotMatch(jobListSource, /已上架，可投递|真实职位已接入|企业已上架职位|mock 职位|fallback 职位|兜底职位|模拟职位/i, 'job list page must not hardcode published-job source or fallback-as-real-job copy');
assert.doesNotMatch(jobDetailSource, /已上架，可投递|真实职位已接入|企业已上架职位|mock 职位|fallback 职位|兜底职位|模拟职位/i, 'job detail page must not hardcode published-job source or fallback-as-real-job copy');
assert.doesNotMatch(jobCardSource, /已上架，可投递|真实职位已接入|企业已上架职位|mock 职位|fallback 职位|兜底职位|模拟职位/i, 'job card must not hardcode published-job source or fallback-as-real-job copy');
assert.doesNotMatch(pagesSource, /uni\.request/, 'job pages must keep requests behind the adapter layer');

console.info('miniapp job api source verification passed');
