import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildMiniappJobListRequestData } from '../src/adapters/miniapp-job-list-query.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path: string) => readFileSync(join(root, path), 'utf8');
const query = read('src/adapters/miniapp-job-list-query.ts');
const filters = read('src/components/jobs/JobHomeFilters.vue');
const controller = read('src/pages/jobs/useJobsHomeController.ts');
const page = read('src/pages/jobs/index.vue');
const adapter = read('src/adapters/job-adapter.ts');

assert.deepEqual(buildMiniappJobListRequestData({ sort: 'nearby' }), { page: 1, pageSize: 20, sort: 'nearby' });
assert.match(query, /sort\?: 'latest' \| 'nearby' \| 'recommended';/);
assert.match(query, /query\.sort === 'latest' \|\| query\.sort === 'nearby' \|\| query\.sort === 'recommended'/, 'nearby must be forwarded without client sorting');
assert.match(filters, /function selectNearby\(\)[\s\S]*sort: 'nearby'/, 'nearby selection must send the formal sort');
assert.match(filters, /query\.sort === 'recommended'[\s\S]*推荐/, 'recommendation must be active only for explicit recommended sort');
assert.match(filters, /!props\.nearbyAvailable[\s\S]*pages\/profile\/address/, 'nearby without valid address must guide to address management');
assert.match(filters, /:aria-disabled="!nearbyAvailable"/, 'nearby must be disabled without valid address');
assert.match(controller, /getNearbyJobDependencyState\(\)/, 'nearby availability must use the address dependency seam');
assert.match(controller, /page: 1[\s\S]*pageSize: JOB_LIST_PAGE_SIZE/, 'nearby changes must refresh server page one');
assert.match(controller, /isNearbyAddressError[\s\S]*请先保存当前住址[\s\S]*当前住址坐标无效/, 'nearby API address errors must map to a formal guide');
assert.match(controller, /去维护住址|请先维护住址/, 'nearby failure must guide address management');
assert.match(controller, /jobListRequestVersion/, 'nearby requests must retain late-response protection');
assert.match(page, /nearby-available/, 'home page must pass nearby availability to the filters');
assert.match(adapter, /sort\?: 'latest' \| 'nearby' \| 'recommended'/, 'job adapter must accept formal sort values');
assert.doesNotMatch(`${query}\n${controller}\n${adapter}`, /haversine|Haversine|Math\.sqrt|distance.*sort|sortRankedJobs|updatedAt.*sort/i, 'nearby must not calculate or locally reorder distances');

console.info('miniapp job home nearby sort verification passed');
