import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path: string) => readFileSync(join(root, path), 'utf8');
const filters = read('src/components/jobs/JobHomeFilters.vue');
const city = read('src/pages/jobs/city.vue');
const advanced = read('src/pages/jobs/filters.vue');
const pages = read('src/pages.json');

assert.match(filters, /job-home-filters__city-chip/);
assert.match(filters, /job-home-filters__filter-chip/);
assert.match(filters, /@tap="openCityPage"/);
assert.match(filters, /@tap="openFilterPage"/);
assert.doesNotMatch(filters, /activePanel|job-home-filters__panel/);
assert.match(filters, /推荐[\s\S]*附近[\s\S]*最新/);
assert.match(filters, /@tap="openSearchPage"/);
assert.match(filters, /\/pages\/jobs\/city\?city=/);
assert.match(filters, /\/pages\/jobs\/filters\?query=/);
assert.match(pages, /"path": "pages\/jobs\/city"/);
assert.match(pages, /"path": "pages\/jobs\/filters"/);
assert.match(city, /uni\.\$emit\('jobs-city-selection-applied'/);
assert.match(advanced, /uni\.\$emit\('jobs-filter-selection-applied'/);
assert.match(advanced, /uni\.\$emit\('jobs-query-clear-all'/);

console.info('miniapp job filter UI verification passed');
