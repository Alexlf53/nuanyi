import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(projectRoot, path), 'utf8');

const recordsPage = readSource('src/pages/records/index.vue');
const recordsController = readSource('src/pages/records/useRecordCenterController.ts');
const jobsController = readSource('src/pages/jobs/useJobsHomeController.ts');

assert.match(recordsPage, /onShow\(\(\) => \{[\s\S]*void refreshRecords\(\);/,
  'records tab must not await network work from onShow');
assert.match(recordsPage, /onHide\(\(\) => \{[\s\S]*invalidateRecordRequests\(\);/,
  'records tab must invalidate requests when hidden');
assert.match(recordsPage, /refreshPromise = undefined;/,
  'records tab must release the hidden page refresh lock');
assert.match(recordsPage, /function clearRefreshPromise\(promise: Promise<void>\)[\s\S]*refreshPromise === promise/,
  'late refresh completion must not clear a newer refresh lock');
assert.doesNotMatch(recordsPage, /onShow\(async/, 'records onShow must not be async');
assert.match(recordsController, /const requestVersion = ref\(0\)/,
  'records controller must own a request version');
assert.match(recordsController, /function invalidateRecordRequests\(\)/,
  'records controller must expose request invalidation');
assert.match(recordsController, /currentRequestVersion !== requestVersion\.value/,
  'records controller must ignore stale read results');
assert.match(recordsController, /loadRecordDataWithState\([\s\S]*append: true/,
  'records pagination must continue through the real adapter');
assert.match(jobsController, /onHide\(\(\) => \{[\s\S]*jobListRequestVersion\.value \+= 1/,
  'jobs tab must invalidate late requests when hidden');
assert.match(jobsController, /requestVersion !== jobListRequestVersion\.value/,
  'jobs controller must ignore stale read results');
assert.doesNotMatch(`${recordsPage}\n${recordsController}\n${jobsController}`, /setTimeout\([^\n]*timeout|catch[\s\S]{0,80}return \[\]/,
  'tab freeze fix must not hide failures with delayed or empty fallbacks');

console.info('miniapp tabbar freeze runtime source verification passed');
