import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(root, path), 'utf8');

const pageSource = readSource('src/pages/jobs/index.vue');
const controllerSource = readSource('src/pages/jobs/useJobsHomeController.ts');

assert.match(pageSource, /import \{ useJobsHomeController \} from '\.\/useJobsHomeController';/, 'jobs home page must consume the page composable seam');
assert.match(pageSource, /const \{[\s\S]*refreshFeedbackState[\s\S]*runtimeCopy[\s\S]*handleRuntimeAction[\s\S]*retryLoadMoreJobs[\s\S]*\} = useJobsHomeController\(\);/, 'jobs home page must read list refresh, load-more, and runtime feedback state from the page composable');
assert.doesNotMatch(pageSource, /loadJobHomePageData|JOB_LIST_PAGE_SIZE|setTimeout|stopPullDownRefresh|jobListRequestVersion|hasLoadedOnce|hasShownOnce|refreshJobs\(options|loadMoreJobs\(\)/, 'jobs home page must not retain local list request orchestration after consolidation');

assert.match(controllerSource, /onLoad\(\(\) => \{\s*void refreshJobs\(\{ source: 'initial' \}\);\s*\}\);/, 'jobs home controller must keep the initial API page load inside the composable');
assert.match(controllerSource, /onPullDownRefresh\(\(\) => \{\s*void refreshJobs\(\{ source: 'pull-down' \}\);\s*\}\);/, 'jobs home controller must keep pull-down refresh inside the composable');
assert.match(controllerSource, /onReachBottom\(\(\) => \{\s*void loadMoreJobs\(\);\s*\}\);/, 'jobs home controller must keep load-more pagination inside the composable');
assert.match(controllerSource, /loadJobHomePageData\(\{[\s\S]*page: 1,[\s\S]*pageSize: JOB_LIST_PAGE_SIZE[\s\S]*\}\)/, 'jobs home controller must refresh the public jobs list through the existing paginated API seam');
assert.match(controllerSource, /page: homeData\.value\.page \+ 1,[\s\S]*pageSize: JOB_LIST_PAGE_SIZE/, 'jobs home controller must keep append reads on the next public jobs page');
assert.match(controllerSource, /items: \[\.\.\.homeData\.value\.jobListScene\.items, \.\.\.nextPageData\.jobListScene\.items\]/, 'jobs home controller must append API job pages instead of resetting to a local full-list slice');
assert.match(controllerSource, /showMockToast\('更多职位加载失败，请稍后重试'\)/, 'jobs home controller must preserve the existing load-more failure feedback');
assert.doesNotMatch(controllerSource, /mock success|fake success|fixture.*success|演示成功/, 'jobs home controller must not introduce mock success or fake fallback paths');

console.info('miniapp jobs home state consolidation verification passed');
