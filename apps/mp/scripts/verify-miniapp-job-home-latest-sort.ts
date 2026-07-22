import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildMiniappJobListRequestData } from '../src/adapters/miniapp-job-list-query';

const miniappRoot = fileURLToPath(new URL('..', import.meta.url));
const repoRoot = join(miniappRoot, '..', '..');
const readMiniapp = (path: string) => readFileSync(join(miniappRoot, path), 'utf8');
const readRepo = (path: string) => readFileSync(join(repoRoot, path), 'utf8');

const querySource = readMiniapp('src/adapters/miniapp-job-list-query.ts');
const filterSource = readMiniapp('src/components/jobs/JobHomeFilters.vue');
const controllerSource = readMiniapp('src/pages/jobs/useJobsHomeController.ts');
const adapterSource = readMiniapp('src/adapters/job-adapter.ts');
const apiDtoSource = readRepo('apps/api/src/modules/apps/miniapp/jobs/job-posting.dto.ts');

assert.deepEqual(buildMiniappJobListRequestData({ sort: 'latest' }), { page: 1, pageSize: 20, sort: 'latest' }, 'latest must send sort with the server page-one defaults');
assert.deepEqual(buildMiniappJobListRequestData({ sort: 'recommended' }), { page: 1, pageSize: 20, sort: 'recommended' }, 'recommended must send the explicit server sort');

assert.match(apiDtoSource, /sort\?: string;/, 'public jobs API must expose the formal sort query field');
assert.match(querySource, /sort\?: 'latest' \| 'nearby' \| 'recommended';/, 'miniapp query must keep all formal sort values');
assert.match(querySource, /data\.sort = query\.sort/, 'miniapp request data must carry formal sort values');
assert.match(querySource, /query\.sort === 'latest' \|\| query\.sort === 'nearby' \|\| query\.sort === 'recommended'[\s\S]*data\.sort = query\.sort/, 'sort must be forwarded without local sorting');
assert.match(filterSource, /class="job-home-filters__sort-tab is-latest"/, 'latest tab must be enabled');
assert.match(filterSource, /最新/, 'latest tab must be visible');
assert.match(filterSource, /@tap="selectLatest"/, 'latest tab must dispatch a formal query');
assert.match(filterSource, /附近/, 'nearby tab must remain visible while latest stays available');
assert.match(filterSource, /function selectLatest\(\)[\s\S]*sort: 'latest'/, 'latest selection must set sort=latest');
assert.match(filterSource, /function selectRecommended\(\)[\s\S]*sort: 'recommended'/, 'recommendation tab must set the formal recommended sort');
assert.match(controllerSource, /page: 1[\s\S]*pageSize: JOB_LIST_PAGE_SIZE/, 'query refresh must read page one from the server');
assert.match(adapterSource, /sort: options\.sort[\s\S]*keyword: options\.keyword/, 'job adapter must pass the formal sort through to the API');
assert.doesNotMatch(adapterSource, /sort\(\(|updatedAt[\s\S]*sort|sortRankedJobs|fallback/i, 'job adapter must not locally sort or fall back');

console.info('miniapp job home latest sort verification passed');
