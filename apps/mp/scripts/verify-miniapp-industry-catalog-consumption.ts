import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { __miniappCompanyIndustryTestSeams } from '../src/adapters/miniapp-company-industry-api.ts';
import { toDto } from '../src/adapters/job-expectation-mapper.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(root, path), 'utf8');
const adapterSource = readSource('src/adapters/miniapp-company-industry-api.ts');
const storeSource = readSource('src/adapters/job-expectation-store.ts');
const pageSource = readSource('src/subpackages/job/expectations.vue');

assert.match(adapterSource, /dictionaries\/company-industries/, 'industry adapter must use the formal dictionary route');
assert.match(adapterSource, /auth: 'anonymous'/, 'industry dictionary must remain publicly readable');
assert.match(pageSource, /listMiniappCompanyIndustries/, 'expectation editor must load industries from the API');
assert.match(pageSource, /mode="selector"[\s\S]*industryPickerLabels/, 'industry must be a single-select picker');
assert.match(pageSource, /industryState === 'loading'[\s\S]*industryState === 'error'/, 'industry loading and failure states must be visible');
assert.match(pageSource, /历史行业已失效，请重新选择/, 'invalid legacy industries must be cleared with a visible notice');
assert.doesNotMatch(pageSource, /互联网\/软件\/信息技术|电子\/通信\/半导体|制造业/, 'industry options must not be copied into the page');
assert.match(storeSource, /allowedIndustries[\s\S]*请选择有效的期望行业/, 'save must reject values outside the API catalog');

const catalog = { items: [{ value: '制造业', label: '制造业' }] };
assert.deepEqual(__miniappCompanyIndustryTestSeams.unwrapCompanyIndustries({ success: true, data: catalog }), catalog, 'adapter must return API catalog items');
assert.throws(() => __miniappCompanyIndustryTestSeams.unwrapCompanyIndustries({ success: false, error: { message: '字典不可用' } }), /字典不可用/);
const baseExpectation = {
  location: { provinceCode: '330000', provinceName: '浙江省', cityCode: '330100', cityName: '杭州市' },
  standardJobCode: 'OCC-WY-001',
  standardJobName: '文员',
  salaryMin: 5000,
  salaryMax: 8000,
};
assert.deepEqual(toDto({ ...baseExpectation, industry: '' }).industries, [], '不限 must submit an empty industries array');
assert.deepEqual(toDto({ ...baseExpectation, industry: '制造业' }).industries, ['制造业'], 'selected industry must be submitted as one API value');

console.info('miniapp industry catalog consumption verification passed');
