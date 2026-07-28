import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const miniappRoot = fileURLToPath(new URL('..', import.meta.url));
const readMiniapp = (path: string) => readFileSync(join(miniappRoot, path), 'utf8');

const pageSource = readMiniapp('src/subpackages/job/search.vue');
const controllerSource = readMiniapp('src/pages/jobs/useJobSearchController.ts');
const homeFiltersSource = readMiniapp('src/components/jobs/JobHomeFilters.vue');
const pagesJsonSource = readMiniapp('src/pages.json');
const querySource = readMiniapp('src/adapters/miniapp-job-list-query.ts');
const adapterSource = readMiniapp('src/adapters/job-adapter.ts');

assert.match(pagesJsonSource, /"path": "pages\/jobs\/search"/, 'search page must be registered as an independent route');
assert.match(homeFiltersSource, /uni\.navigateTo\(\{ url: '\/pages\/jobs\/search' \}\)/, 'home search icon must navigate to the independent page');
assert.match(pageSource, /v-model="inputKeyword"/, 'search page must own the keyword draft');
assert.match(pageSource, /@tap="clearSearch"/, 'search page must expose clear');
assert.match(pageSource, /@tap="submitSearch"|@confirm="submitSearch"/, 'search page must submit search');
assert.match(controllerSource, /loadJobHomePageData\(\{[\s\S]*keyword: normalizedKeyword \|\| undefined[\s\S]*page: 1[\s\S]*pageSize: JOB_LIST_PAGE_SIZE/, 'search must use the formal keyword/page/pageSize API query');
assert.match(controllerSource, /loadJobHomePageData\(\{[\s\S]*keyword: keyword\.value \|\| undefined[\s\S]*page: homeData\.value\.page \+ 1[\s\S]*pageSize: JOB_LIST_PAGE_SIZE/, 'search continuation must use server pagination');
assert.match(controllerSource, /runtimeCopy\.value = loadingCopy[\s\S]*runtimeCopy\.value = errorCopy\(error\)/, 'search must expose loading and API error states');
assert.match(controllerSource, /runtimeCopy\.value = nextHomeData\.jobListScene\.items\.length \? undefined : emptyCopy/, 'search must expose an API-backed empty state');
assert.match(controllerSource, /loadMoreFailed\.value = true/, 'search must expose continuation failures');
assert.match(controllerSource, /requestVersion[\s\S]*currentVersion !== requestVersion\.value/, 'search must ignore late responses after query or page changes');
assert.doesNotMatch(controllerSource, /\.filter\(|fallback|fixture|mock/i, 'search must not locally filter or fake successful results');
assert.match(querySource, /keyword\?: string;[\s\S]*page\?: number;|page\?: number;[\s\S]*keyword\?: string;/, 'job query must retain formal keyword and pagination fields');
assert.match(adapterSource, /fetchMiniappJobPage/, 'search must reuse the formal public jobs adapter');

console.info('miniapp job home independent search verification passed');
