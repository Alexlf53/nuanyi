import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const adapter = readFileSync(join(root, 'src/features/enterprise-pages/company/company-onboarding-api-adapter.ts'), 'utf8');
const model = readFileSync(join(root, 'src/features/enterprise-pages/company/company-onboarding-model.ts'), 'utf8');

assert.doesNotMatch(adapter, /uploadToken: ''/);
assert.doesNotMatch(adapter, /uploadUrl: ''/);
assert.match(model, /interface CompanyOnboardingFileRef/);
assert.match(model, /interface CompanyOnboardingUploadRef extends CompanyOnboardingFileRef/);
assert.match(adapter, /北京市\|天津市\|上海市\|重庆市/);
assert.match(adapter, /自治州/);
assert.doesNotMatch(adapter, /浙江省杭州市西湖区/);
console.log('enterprise company onboarding model boundary verification passed');
