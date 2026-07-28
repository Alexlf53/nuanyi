import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path: string) => readFileSync(join(root, path), 'utf8');
const page = read('src/subpackages/job/filters.vue');
const pageController = read('src/pages/jobs/index.vue');
const controller = read('src/pages/jobs/useJobsHomeController.ts');
const query = read('src/adapters/miniapp-job-list-query.ts');

assert.match(page, /label: '经验要求'[\s\S]*label: '学历要求'/);
assert.match(page, /label: '薪资待遇'[\s\S]*label: '公司性质'[\s\S]*label: '公司规模'[\s\S]*label: '残障类别'[\s\S]*label: '残障等级'/);
assert.match(page, /@tap="clearAll"[\s\S]*@tap="applyFilters"/);
assert.match(page, /uni\.\$emit\('jobs-filter-selection-applied'/);
assert.match(pageController, /jobs-filter-selection-applied/);
assert.match(pageController, /applyQuery\(\{ \.\.\.activeQuery\.value/);
assert.match(controller, /page:\s*1[\s\S]*pageSize/);
for (const field of ['salaryRange', 'companyNature', 'companySize', 'disabilityType', 'disabilityLevel']) {
  assert.match(query, new RegExp(field));
}
assert.doesNotMatch(query, /fallback|fixture|mock/i);

for (const field of ['salaryRange', 'companyNature', 'companySize', 'disabilityType', 'disabilityLevel', 'experienceRequirement', 'educationRequirement']) {
  assert.match(page, new RegExp(`${field}\\.value = undefined`), `${field} must be cleared by the filter reset action`);
  assert.match(page, new RegExp(`${field}: ${field}\\.value`), `${field} must be emitted by the filter apply action`);
}

console.info('miniapp job home advanced filter page verification passed');
