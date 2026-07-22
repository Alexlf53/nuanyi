import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const basic = readSource('src/features/enterprise-pages/company/basic-info-card.tsx');
const contact = readSource('src/features/enterprise-pages/company/contact-info-card.tsx');
const adapter = readSource('src/features/enterprise-pages/company/company-onboarding-api-adapter.ts');

assert.match(basic, /name="registeredAddress"/);
assert.doesNotMatch(basic, /AdministrativeDivisionCascader|name="registeredRegion"|label="详细地址"/);
assert.match(contact, /title="管理员信息"/);
assert.match(contact, /label="管理员姓名"/);
assert.match(contact, /label="管理员手机号"/);
assert.match(contact, /name="wechatId"[\s\S]*maxLength=\{20\}/);
assert.match(contact, /name="contactEmail"[\s\S]*required: true[\s\S]*max: 100/);
assert.doesNotMatch(contact, /label="联系座机号"|name="landlinePhone"/);
assert.match(adapter, /registeredAddress: values\.registeredAddress\.trim\(\)/);
assert.match(adapter, /companyShortName: values\.shortName\.trim\(\) \|\| null/);
assert.doesNotMatch(adapter, /landlinePhone: values\.landlinePhone/);

console.log('enterprise company certification form guard passed');

function readSource(relativePath) {
  return readFileSync(new URL(`../${relativePath}`, import.meta.url), 'utf8');
}
