import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { mapAddressDetail } from '../src/adapters/company-detail-adapter.ts';

const adapter = readFileSync(new URL('../src/adapters/miniapp-company-detail-api.ts', import.meta.url), 'utf8');
const mapper = readFileSync(new URL('../src/adapters/company-detail-adapter.ts', import.meta.url), 'utf8');
const page = readFileSync(new URL('../src/subpackages/company/detail.vue', import.meta.url), 'utf8');
const jobDetail = readFileSync(new URL('../src/subpackages/job/detail.vue', import.meta.url), 'utf8');

assert.match(adapter, /miniapp\/companies/);
assert.match(adapter, /PublicCompanyDetailContentDto/);
assert.doesNotMatch(adapter, /enterprise\/company/);
assert.match(mapper, /companyBenefitDisplayMeta/);
assert.match(mapper, /companyTalentDevelopmentDisplayMeta/);
assert.match(mapper, /readUrl/);
assert.match(mapper, /addressDetail: mapAddressDetail\(dto\.address\)/);
assert.match(mapper, /staticMap\.status === 'ready'/);
assert.match(mapper, /buildMpRequestURL\(dto\.staticMap\.readUrl\)/);
assert.match(page, /正在加载公司资料/);
assert.match(page, /公司资料暂不可用/);
assert.match(page, /公司暂未公开相册/);
assert.match(page, /图片加载失败/);
assert.match(page, /正在加载公司位置图/);
assert.match(page, /公司位置图加载失败/);
assert.match(page, /公司暂未公开可用位置图/);
assert.match(page, /detail\.addressDetail/);
assert.match(jobDetail, /查看公司公开资料/);
assert.doesNotMatch(`${page}\n${mapper}`, /companyAddress|job-location-static-map|高德|百度地图|腾讯地图|chooseLocation|MapContext|AK=|apiKey|mock|fixture|fallback/i);
assert.doesNotMatch(jobDetail, /companyAddress=/, 'job detail must not pass its work address as company address');
assert.equal(mapAddressDetail('浙江省杭州市西湖区暖益路 88 号 A 座'), '暖益路 88 号 A 座');
assert.equal(mapAddressDetail(null), '');

console.log('miniapp company detail content guard passed');
