import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const miniappRoot = fileURLToPath(new URL('..', import.meta.url));
const readMiniapp = (path: string) => readFileSync(join(miniappRoot, path), 'utf8');

const filtersSource = readMiniapp('src/components/jobs/JobHomeFilters.vue');
const controllerSource = readMiniapp('src/pages/jobs/useJobsHomeController.ts');
const divisionAdapterSource = readMiniapp('src/adapters/miniapp-administrative-division-api.ts');
const jobQuerySource = readMiniapp('src/adapters/miniapp-job-list-query.ts');

assert.match(divisionAdapterSource, /\/api\/v1\/dictionaries\/administrative-divisions/, 'city panel must use the formal administrative division route');
assert.match(divisionAdapterSource, /parentCode/, 'city panel must read children through parentCode');
assert.doesNotMatch(divisionAdapterSource, /高德|amap|gaode|pca-code|fallback|fixture|mock|localStorage|storage/i, 'city panel must not use a map provider, local dataset, fallback, or cache');

assert.match(filtersSource, /const activePanel = ref<'city' \| 'filters' \| null>\(null\)/, 'city and advanced filters must keep separate panel state');
assert.match(filtersSource, /activePanel === 'city'[\s\S]*aria-label="省"[\s\S]*aria-label="市"[\s\S]*aria-label="区县"/, 'city panel must expose province/city/district levels');
assert.match(filtersSource, /@tap="cancelCity"|cancelCityPanel/, 'city panel must support cancel');
assert.match(filtersSource, /@tap="clearCity"|clearCitySelection/, 'city panel must support clear');
assert.match(filtersSource, /@tap="applyCity"|applyCitySelection/, 'city panel must support apply');
assert.match(filtersSource, /正在加载行政区|重试加载行政区|行政区加载失败/, 'city panel must expose loading/error/retry states');
assert.match(filtersSource, /暂无可用下级行政区/, 'city panel must expose an empty state');
assert.match(filtersSource, /activePanel === 'filters'[\s\S]*job-home-filters__picker/, 'advanced filters must remain a separate panel');
assert.doesNotMatch(filtersSource.match(/<view v-if="activePanel === 'city'"[\s\S]*?<\/view>/)?.[0] ?? '', /experienceOptions|educationOptions|经验要求|学历要求/, 'city panel must not include advanced filters');

assert.match(controllerSource, /listMiniappAdministrativeDivisions\(\)/, 'controller must load root provinces from the API');
assert.match(controllerSource, /listMiniappAdministrativeDivisions\(province\.code\)/, 'controller must load cities by province parentCode');
assert.match(controllerSource, /listMiniappAdministrativeDivisions\(city\.code\)/, 'controller must load districts by city parentCode');
assert.match(controllerSource, /cityRequestVersion/, 'administrative division requests must have a version seam');
assert.match(controllerSource, /requestVersion !== cityRequestVersion\.value/, 'late administrative division responses must not overwrite the draft');
assert.match(controllerSource, /activeQuery\.value = \{ \.\.\.activeQuery\.value, city: city\.name \}/, 'apply must write only the formal city text query');
assert.match(controllerSource, /page:\s*1[\s\S]*pageSize:\s*JOB_LIST_PAGE_SIZE/, 'city apply/clear must use the server first-page refresh path');
assert.doesNotMatch(jobQuerySource, /province|district|administrative|nearby|sortBy|fallback/i, 'job query must not invent local administrative or sorting fields');

console.info('miniapp job home city panel verification passed');
