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

const cityPanelStart = source.indexOf('<view v-if="activePanel === \'city\'"');
const filterPanelStart = source.indexOf('<view v-if="activePanel === \'filters\'"');
const cityPanel = source.slice(cityPanelStart, filterPanelStart);
const filterPanel = source.slice(filterPanelStart);

assert.match(cityPanel, /aria-label="省"[\s\S]*aria-label="市"[\s\S]*aria-label="区县"/, 'city panel must expose province/city/district selection');
assert.match(cityPanel, /aria-label="省"[\s\S]*aria-label="市"[\s\S]*aria-label="区县"/, 'city panel must expose the three administrative division levels');
assert.doesNotMatch(cityPanel, /experienceOptions|educationOptions|经验要求|学历要求/, 'city panel must not expose experience or education filters');
assert.match(filterPanel, /job-home-filters__picker/, 'filter panel must expose formal filter controls');
assert.doesNotMatch(filterPanel, /v-model="draftQuery.city"/, 'filter panel must not edit city');

console.info('miniapp job filter UI verification passed');
