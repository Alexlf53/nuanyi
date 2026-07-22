import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path: string) => readFileSync(join(root, path), 'utf8');
const page = read('src/pages/jobs/city.vue');
const adapter = read('src/adapters/miniapp-administrative-division-api.ts');
const controller = read('src/pages/jobs/useJobsHomeController.ts');

assert.match(adapter, /administrative-divisions/);
assert.match(page, /listMiniappAdministrativeDivisions\(\)/);
assert.match(page, /listMiniappAdministrativeDivisions\(province\.code\)/);
assert.match(page, /listMiniappAdministrativeDivisions\(city\.code\)/);
assert.match(page, /jobs-city-page__columns/);
assert.match(page, /aria-label="省"[\s\S]*aria-label="市"[\s\S]*aria-label="区县"/);
assert.match(page, /jobs-city-page__option[\s\S]*is-active/);
assert.doesNotMatch(page, /jobs-city-page__header|jobs-city-page__back/);
assert.match(page, /正在加载行政区|行政区加载失败|重试/);
assert.match(page, /uni\.\$emit\('jobs-city-selection-applied'/);
assert.doesNotMatch(page, /高德|amap|gaode|fallback|fixture|mock|localStorage|storage/i);
assert.match(controller, /function applyQuery\(query: MiniappJobListQuery\)[\s\S]*refreshJobs\(\{ source: 'query' \}\)/);
assert.match(controller, /page:\s*1[\s\S]*pageSize:\s*JOB_LIST_PAGE_SIZE/);

console.info('miniapp job home city page verification passed');
