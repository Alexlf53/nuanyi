import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path: string) => readFileSync(join(root, path), 'utf8');
const page = read('src/pages/jobs/filters.vue');
const pageController = read('src/pages/jobs/index.vue');
const controller = read('src/pages/jobs/useJobsHomeController.ts');
const query = read('src/adapters/miniapp-job-list-query.ts');

assert.match(page, /aria-label="经验要求"[\s\S]*aria-label="学历要求"/);
assert.match(page, /薪资[\s\S]*企业性质[\s\S]*公司规模[\s\S]*所处行业/);
assert.match(page, /@tap="goBack"[\s\S]*@tap="resetFilters"[\s\S]*@tap="clearAll"[\s\S]*@tap="applyFilters"/);
assert.match(page, /uni\.\$emit\('jobs-filter-selection-applied'/);
assert.match(page, /uni\.\$emit\('jobs-query-clear-all'/);
assert.match(pageController, /jobs-filter-selection-applied/);
assert.match(pageController, /jobs-query-clear-all/);
assert.match(pageController, /applyQuery\(\{ \.\.\.activeQuery\.value/);
assert.match(controller, /page:\s*1[\s\S]*pageSize/);
assert.doesNotMatch(query, /salary|companyNature|companyScale|industry|fallback|fixture|mock/i);

console.info('miniapp job home advanced filter page verification passed');
