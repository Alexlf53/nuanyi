import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(root, path), 'utf8');

const apiSource = readSource('src/adapters/miniapp-job-api.ts');
const querySource = readSource('src/adapters/miniapp-job-list-query.ts');
const mapperSource = readSource('src/adapters/miniapp-job-mapper.ts');
const adapterSource = readSource('src/adapters/job-adapter.ts');
const pageSource = readSource('src/pages/jobs/index.vue');

assert.match(querySource, /page:\s*number[\s\S]*pageSize:\s*number[\s\S]*keyword\??:/, 'job query seam must carry page, pageSize, and keyword');
assert.match(querySource, /data\.keyword\s*=\s*keyword/, 'keyword must be sent to the API query');
assert.match(apiSource, /fetchMiniappJobPage[\s\S]*mapMiniappJobListPageResponse/, 'job API adapter must consume the paged response mapper');
assert.match(mapperSource, /pagination[\s\S]*page[\s\S]*pageSize[\s\S]*totalItems[\s\S]*totalPages[\s\S]*hasMore/, 'job mapper must preserve pagination metadata');
assert.match(mapperSource, /publicationState, dto\.status/, 'job mapper must preserve the API status field');
assert.match(adapterSource, /loadJobHomePageData[\s\S]*page: options\.page[\s\S]*pageSize: options\.pageSize/, 'job adapter must expose page/pageSize readback');
assert.match(pageSource, /onReachBottom[\s\S]*loadMoreJobs/, 'job page must continue loading at the list boundary');
assert.match(pageSource, /page: 1[\s\S]*pageSize: JOB_LIST_PAGE_SIZE/, 'job page must request the first API page');
assert.match(pageSource, /homeData\.value\.page \+ 1[\s\S]*pageSize: JOB_LIST_PAGE_SIZE/, 'job page must request the next API page');
assert.match(pageSource, /items:\s*\[\.\.\.homeData\.value\.jobListScene\.items,\s*\.\.\.nextPageData\.jobListScene\.items\]/, 'job page must append API page items');
assert.doesNotMatch(pageSource, /jobListScene\.items\.slice|jobListScene\.items\.filter/, 'job page must not locally page or filter a full job list');

console.info('miniapp public job pagination readback verification passed');
