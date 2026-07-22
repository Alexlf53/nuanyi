import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const basicInfo = readSource('src/features/enterprise-pages/company/basic-info-card.tsx');
const contactInfo = readSource('src/features/enterprise-pages/company/contact-info-card.tsx');
const profileAdapter = readSource('src/features/enterprise-pages/company/company-onboarding-api-adapter.ts');
const profileFlow = readSource('src/features/enterprise-pages/company/use-company-onboarding-flow.ts');
const apiContract = readSource('../api/src/modules/apps/enterprise/company-onboarding/company-onboarding.dto.ts');

for (const field of ['公司全称', '公司简称', '统一社会信用代码', '公司性质', '行业', '注册地址', '详细地址']) {
  assert.match(basicInfo, new RegExp(`label=\\"${field}\\"|label: '${field}'`));
}

for (const field of ['招聘联系人', '招聘联系人手机号', '联系座机号']) {
  assert.match(contactInfo, new RegExp(`label=\\"${field}\\"|label: '${field}'`));
}

for (const unsupportedField of ['法人姓名', '无障碍支持标签']) {
  assert.doesNotMatch(basicInfo, new RegExp(`label=\\"${unsupportedField}\\"|label: '${unsupportedField}'`));
}

for (const unsupportedField of ['微信号', '联系邮箱']) {
  assert.doesNotMatch(contactInfo, new RegExp(`label=\\"${unsupportedField}\\"|label: '${unsupportedField}'`));
}

assert.match(profileAdapter, /const companyProfileEndpoint = '\/enterprise\/company\/profile'/);
assert.match(profileAdapter, /method: 'PUT'/);
assert.match(profileFlow, /const refreshedState = await getCurrentCompanyProfile\(sessionContext\)/);
assert.doesNotMatch(apiContract, /companyScale|financingStage/);

console.log('enterprise company profile completion guard passed');

function readSource(relativePath) {
  return readFileSync(new URL(`../${relativePath}`, import.meta.url), 'utf8');
}
