import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));
const source = readFileSync(join(projectRoot, 'src/components/jobs/JobHomeFilters.vue'), 'utf8');

assert.match(source, /job-home-filters__city-chip/, 'job filters must expose a dedicated city control');
assert.match(source, /job-home-filters__filter-chip/, 'job filters must expose a dedicated filter control');
assert.match(source, /job-home-filters__search-submit[\s\S]*aria-label="提交职位搜索"/, 'job search must keep an explicit compact submit control');
assert.doesNotMatch(source, />\s*城市和筛选\s*</, 'job filters must not combine city and filters into one oversized control');
assert.match(source, /const activePanel = ref<'city' \| 'filters' \| null>\(null\)/, 'city and filter controls must keep independent panel state');
assert.match(source, /@tap="openCityPanel"/, 'city control must open the city-only panel');
assert.match(source, /@tap="openFilterPanel"/, 'filter control must open the experience and education panel');

const cityPanel = source.match(/<view v-if="activePanel === 'city'"[\s\S]*?<\/view>/)?.[0] ?? '';
const filterPanel = source.match(/<view v-if="activePanel === 'filters'"[\s\S]*?<\/view>/)?.[0] ?? '';

assert.match(cityPanel, /v-model="draftQuery.city"/, 'city panel must edit the city query field');
assert.doesNotMatch(cityPanel, /job-home-filters__picker/, 'city panel must not expose experience or education filters');
assert.match(filterPanel, /job-home-filters__picker/, 'filter panel must expose formal filter controls');
assert.doesNotMatch(filterPanel, /v-model="draftQuery.city"/, 'filter panel must not edit city');

console.info('miniapp job filter UI verification passed');
