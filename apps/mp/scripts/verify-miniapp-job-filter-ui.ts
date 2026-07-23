import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseCityRouteQuery, parseJobFilterRouteQuery } from '../src/pages/jobs/job-filter-route-query';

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
assert.match(advanced, /function clearAll\(\)[\s\S]*experienceRequirement\.value = undefined[\s\S]*educationRequirement\.value = undefined/);
assert.doesNotMatch(advanced, /function clearAll\(\)[\s\S]*uni\.navigateBack\(\)/);
assert.match(advanced, /jobs-filters-page__categories[\s\S]*jobs-filters-page__options/);
assert.match(advanced, /jobs-filters-page__category-mark/);
assert.doesNotMatch(advanced, /jobs-filters-page__options-title|jobs-filters-page__utility-actions|>取消<|>重置</);
assert.match(advanced, /jobs-filters-page__actions[\s\S]*jobs-filters-page__secondary[\s\S]*jobs-filters-page__primary/);
for (const label of ['薪资待遇', '经验要求', '学历要求', '公司性质', '公司规模', '残障类别', '残障等级']) {
  assert.match(advanced, new RegExp(label), `advanced filters must list ${label}`);
}
assert.match(advanced, /supported: false/);
assert.match(advanced, /:disabled="!activeCategoryConfig\.supported"/);
assert.match(advanced, /if \(!category\.supported\) return/);
for (const key of ['salary', 'companyNature', 'companySize', 'disabilityType', 'disabilityLevel']) {
  assert.match(advanced, new RegExp(`key: '${key}'[^\\n]*options: \\[\\]`), `${key} must have no local option catalog`);
}
assert.doesNotMatch(advanced, /3K以下|3-5K|5-10K|10-20K|20K以上|国有|私营|外资|集体|混合所有制|0-20人|20-99人|100-500人|视力残疾|听力残疾|言语残疾|肢体残疾|智力残疾|精神残疾|多重残疾|2级及以下|3级及以下|4级及以下/);
assert.doesNotMatch(advanced, /等待职位 API 契约|jobList|filter\(/);
assert.doesNotMatch(city, /jobs-city-page__header|jobs-city-page__back/);
assert.doesNotMatch(advanced, /jobs-filters-page__header|jobs-filters-page__back/);
assert.deepEqual(parseJobFilterRouteQuery('%E0%A4%A'), {});
assert.deepEqual(parseJobFilterRouteQuery(encodeURIComponent('{"experienceRequirement":42}')), {});
assert.equal(parseCityRouteQuery('%E0%A4%A'), '');

console.info('miniapp job filter UI verification passed');
