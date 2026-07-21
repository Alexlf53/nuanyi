import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const adapter = readFileSync(new URL('../src/adapters/miniapp-company-detail-api.ts', import.meta.url), 'utf8');
const mapper = readFileSync(new URL('../src/adapters/company-detail-adapter.ts', import.meta.url), 'utf8');
const page = readFileSync(new URL('../src/pages/company/detail.vue', import.meta.url), 'utf8');
const jobDetail = readFileSync(new URL('../src/pages/jobs/detail.vue', import.meta.url), 'utf8');

assert.match(adapter, /miniapp\/companies/);
assert.match(adapter, /PublicCompanyDetailContentDto/);
assert.doesNotMatch(adapter, /enterprise\/company/);
assert.match(mapper, /companyBenefitDisplayMeta/);
assert.match(mapper, /companyTalentDevelopmentDisplayMeta/);
assert.match(mapper, /readUrl/);
assert.match(page, /正在加载公司资料/);
assert.match(page, /公司资料暂不可用/);
assert.match(page, /公司暂未公开相册/);
assert.match(page, /图片加载失败/);
assert.match(jobDetail, /查看公司公开资料/);
assert.doesNotMatch(page, /mock|fixture|fallback/i);

console.log('miniapp company detail content guard passed');
