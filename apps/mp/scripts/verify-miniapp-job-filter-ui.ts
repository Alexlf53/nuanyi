import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseCityRouteQuery, parseJobFilterRouteQuery } from '../src/subpackages/job/job-filter-route-query';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path: string) => readFileSync(join(root, path), 'utf8');
const filters = read('src/components/jobs/JobHomeFilters.vue');
const city = read('src/subpackages/job/city.vue');
const advanced = read('src/subpackages/job/filters.vue');
const pages = read('src/pages.json');

assert.match(filters, /job-home-filters__city-chip/);
assert.match(filters, /job-home-filters__filter-chip/);
assert.match(filters, /@tap="openCityPage"/);
assert.match(filters, /@tap="openFilterPage"/);
assert.doesNotMatch(filters, /activePanel|job-home-filters__panel/);
assert.match(filters, /推荐[\s\S]*附近[\s\S]*最新/);
assert.match(filters, /@tap="openSearchPage"/);
assert.match(filters, /\/subpackages\/job\/city\?city=/);
assert.match(filters, /\/subpackages\/job\/filters\?query=/);
assert.match(pages, /"root": "subpackages\/job"[\s\S]*"path": "city"/);
assert.match(pages, /"root": "subpackages\/job"[\s\S]*"path": "filters"/);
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
assert.match(advanced, /supported: true/);
assert.match(advanced, /:disabled="!activeCategoryConfig\.supported"/);
assert.match(advanced, /if \(!category\.supported\) return/);
for (const field of ['salaryRange', 'companyNature', 'companySize', 'disabilityType', 'disabilityLevel']) {
  assert.match(advanced, new RegExp(`${field}\\.value`), `${field} must have a draft value`);
  assert.match(advanced, new RegExp(`${field}: ${field}\\.value`), `${field} must be applied to the query`);
}
assert.doesNotMatch(advanced, /等待职位 API 契约|jobList|filter\(/);
assert.doesNotMatch(city, /jobs-city-page__header|jobs-city-page__back/);
assert.doesNotMatch(advanced, /jobs-filters-page__header|jobs-filters-page__back/);
assert.deepEqual(parseJobFilterRouteQuery('%E0%A4%A'), {});
assert.deepEqual(parseJobFilterRouteQuery(encodeURIComponent('{"experienceRequirement":42}')), {});
assert.equal(parseCityRouteQuery('%E0%A4%A'), '');

console.info('miniapp job filter UI verification passed');
