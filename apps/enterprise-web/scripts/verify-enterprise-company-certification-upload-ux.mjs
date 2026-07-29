import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const navigation = readSource('src/features/navigation/enterprise-navigation.ts');
const profile = readSource('src/features/enterprise-pages/company-profile-board.tsx');
const basicInfo = readSource('src/features/enterprise-pages/company/basic-info-card.tsx');
const license = readSource('src/features/enterprise-pages/company/license-upload-card.tsx');
const onboardingHelpers = readSource('src/features/enterprise-pages/company/company-onboarding-helpers.ts');

assert.match(navigation, /label: '公司认证',\s+href: '\/company\/profile'/);
assert.doesNotMatch(navigation, /label: '企业认证'/);
assert.match(profile, /title="公司认证状态暂不可用"/);

assert.match(license, /onClick=\{\(\) => fileInputRef\.current\?\.click\(\)\}/);
assert.match(license, /上传执照/);
assert.match(basicInfo, /onClick=\{\(\) => fileInputRef\.current\?\.click\(\)\}/);
assert.match(basicInfo, /上传图片/);
assert.match(license, /type="file"[\s\S]*hidden/);
assert.match(basicInfo, /type="file"[\s\S]*hidden/);

assert.match(basicInfo, /uploaded && logoUrl \? \(/);
assert.match(license, /accept="\.jpg,\.jpeg,\.png"/);
assert.match(license, /支持 JPG、PNG 格式/);
assert.doesNotMatch(license, /PDF 格式|点击预览/);
assert.doesNotMatch(basicInfo, /公司logo-暖益科技\.png/);
assert.doesNotMatch(onboardingHelpers, /公司logo-暖益科技\.png|营业执照-暖益科技有限公司\.pdf/);

console.log('enterprise company certification upload UX guard passed');

function readSource(relativePath) {
  return readFileSync(new URL(`../${relativePath}`, import.meta.url), 'utf8');
}
