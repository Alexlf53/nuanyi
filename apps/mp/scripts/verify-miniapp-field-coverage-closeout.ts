import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { formatExpectationCity, formatExpectationSalary } from '../src/adapters/job-expectation-mapper';
import { mapMiniappJob } from '../src/adapters/miniapp-job-mapper';

const miniappRoot = fileURLToPath(new URL('..', import.meta.url));
const read = (path: string) => readFileSync(join(miniappRoot, path), 'utf8');
const resumeEdit = read('src/subpackages/resume/edit.vue');
const resumePage = read('src/subpackages/resume/index.vue');
assert.match(resumeEdit, /basicForm\.birthMonth/);
assert.match(resumeEdit, /birthMonth: basicForm\.birthMonth\.trim\(\) \|\| undefined/);
assert.equal(formatExpectationCity({ provinceCode: '330000', provinceName: '浙江省', cityCode: '330100', cityName: '杭州市' }), '浙江省·杭州市');
assert.equal(formatExpectationSalary(5000, 8000), '5000-8000元');
assert.match(resumePage, /loadJobExpectations\(\)/);
assert.doesNotMatch(resumeEdit, /salaryExpectation|expectedCities|expectedPosition/);

const sameTitle = mapMiniappJob({ id: 'same-title', title: '客服', standardJobName: '客服', salaryMonths: 13 });
assert.equal(sameTitle.standardJobName, undefined);
assert.equal(sameTitle.salaryMonths, 13);
const distinctTitle = mapMiniappJob({ id: 'distinct-title', title: '高级客服主管', standardJobName: '客服主管', salaryMonths: 12 });
assert.equal(distinctTitle.standardJobName, '客服主管');
assert.equal(distinctTitle.salaryMonths, 12);

console.info('miniapp field coverage closeout verification passed');
