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
assert.match(page, /restoreInitialCitySelection/);
assert.match(page, /listMiniappAdministrativeDivisions\(province\.code\)[\s\S]*cityNameMatches/);
assert.match(page, /selectedProvince\.value = province[\s\S]*selectedCity\.value = city/);
assert.match(page, /districtOptions\.value = \[\]/);
assert.match(page, /jobs-city-page__actions[\s\S]*清空[\s\S]*确认/);
assert.match(page, /position: fixed[\s\S]*safe-area-inset-bottom/);
assert.match(page, /jobs-city-page__secondary[\s\S]*#f1f2f3/);
assert.match(page, /jobs-city-page__primary[\s\S]*var\(--ny-color-primary\)/);
assert.match(page, /jobs-city-page__columns[\s\S]*height: 0[\s\S]*flex: 1/);
assert.match(page, /jobs-city-page__column[\s\S]*height: 100%/);
assert.match(page, /jobs-city-page__primary \{[\s\S]*background: var\(--ny-color-primary\); color: #fff/);
assert.match(page, /aria-disabled="!selectedCity"/);
assert.match(page, /padding-bottom: 0 !important/);
assert.doesNotMatch(page, /jobs-city-page__header|jobs-city-page__back/);
assert.match(page, /正在加载行政区|行政区加载失败|重试/);
assert.match(page, /uni\.\$emit\('jobs-city-selection-applied'/);
assert.doesNotMatch(page, /高德|amap|gaode|fallback|fixture|mock|localStorage|storage/i);
assert.match(controller, /function applyQuery\(query: MiniappJobListQuery\)[\s\S]*refreshJobs\(\{ source: 'query' \}\)/);
assert.match(controller, /page:\s*1[\s\S]*pageSize:\s*JOB_LIST_PAGE_SIZE/);

console.info('miniapp job home city page verification passed');
