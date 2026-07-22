import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));
const source = readFileSync(join(projectRoot, 'src/components/jobs/JobHomeFilters.vue'), 'utf8');
const controllerSource = readFileSync(join(projectRoot, 'src/pages/jobs/useJobsHomeController.ts'), 'utf8');
const pageSource = readFileSync(join(projectRoot, 'src/pages/jobs/index.vue'), 'utf8');
const style = source.slice(source.indexOf('<style'));

const sortRowStart = source.indexOf('<view class="job-home-filters__sort-row"');
const sortRowEnd = source.indexOf('<view v-if="activePanel ===', sortRowStart);
const sortRow = source.slice(sortRowStart, sortRowEnd);

assert.ok(sortRowStart >= 0, 'job home must keep a single second navigation row');
assert.match(sortRow, /推荐[\s\S]*附近[\s\S]*最新/, 'sort controls must stay in the second row');
assert.doesNotMatch(sortRow, /全部（推荐）/, 'recommendation tab must use the concise label');
assert.doesNotMatch(sortRow, /<button[^>]*job-home-filters__sort-tab/, 'sort tabs must be plain text without disabled button blocks');
assert.match(sortRow, /job-home-filters__city-chip[\s\S]*job-home-filters__filter-chip/, 'city and filter controls must share the second row');
assert.doesNotMatch(source, /<view class="job-home-filters__actions"/, 'city/filter controls must not create a third top row');
assert.match(source, /job-home-filters__expectation-row[\s\S]*job-home-filters__icon-button[\s\S]*aria-label="搜索职位"/, 'expectation tabs and actions must stay in the first row');
assert.match(style, /\.job-home-filters__city-chip,\s*\.job-home-filters__filter-chip\s*\{[\s\S]*background:\s*var\(--ny-color-filter-bg\)[\s\S]*color:\s*var\(--ny-color-title\)/, 'city/filter controls must use neutral styling');
assert.doesNotMatch(style, /\.job-home-filters__city-chip,\s*\.job-home-filters__filter-chip\s*\{[\s\S]*color:\s*var\(--ny-color-primary\)/, 'city/filter controls must not use the green primary color');
assert.match(style, /\.job-home-filters__icon-button\s*\{[\s\S]*background:\s*transparent[\s\S]*color:\s*var\(--ny-color-title\)/, 'add/search icons must use the neutral top-nav treatment');
assert.match(style, /\.job-home-filters__sort-tab\.is-active\s*\{[\s\S]*font-weight:\s*700/, 'active sorting must use bold plain text');
assert.doesNotMatch(style, /\.job-home-filters__sort-tab\.is-active\s*\{[\s\S]*border-bottom/, 'active sorting must not use an underline block');
assert.match(source, /请先添加职位期望/, 'missing login or expectations must use the add-expectation placeholder');
assert.match(controllerSource, /MiniappRequestError[\s\S]*expectationState\.value = 'empty'/, 'unauthenticated expectation reads must use the placeholder state');
assert.match(source, /activePanel === 'filters'[\s\S]*aria-label="清空全部职位条件"[\s\S]*@tap="clearAll"/, 'filter panel must expose clear-all conditions action');
assert.match(pageSource, /@clear-all-query="clearAllQuery"/, 'job home must wire the clear-all action to the controller');
assert.match(controllerSource, /function clearAllQuery\(\)[\s\S]*cityDraft\.value = \{\}[\s\S]*activeQuery\.value = \{\}[\s\S]*refreshJobs\(\{ source: 'query' \}\)/, 'clear-all must reset query and city state through page-one refresh');

console.info('miniapp job home BOSS top nav verification passed');
