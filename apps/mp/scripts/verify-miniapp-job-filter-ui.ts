import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));
const source = readFileSync(join(projectRoot, 'src/components/jobs/JobHomeFilters.vue'), 'utf8');

assert.match(source, /job-home-filters__city-chip/, 'job filters must expose a dedicated city control');
assert.match(source, /job-home-filters__filter-chip/, 'job filters must expose a dedicated filter control');
assert.match(source, /job-home-filters__expectation-row/, 'job home must keep an expectation layer');
assert.match(source, /job-home-filters__sort-row[\s\S]*全部（推荐）[\s\S]*附近[\s\S]*最新/, 'job home must keep the three sort tabs');
assert.match(source, /job-home-filters__icon-button[\s\S]*aria-label="搜索职位（搜索页待接入）"/, 'job home must reserve a compact search icon without a resident search field');
assert.doesNotMatch(source, /class="job-home-filters__search-input"/, 'job home must not keep a resident search input');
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
