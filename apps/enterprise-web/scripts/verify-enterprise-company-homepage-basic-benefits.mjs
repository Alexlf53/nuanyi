import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const shell = readFileSync(join(root, 'src/features/enterprise-pages/company-homepage-board.tsx'), 'utf8');
const profile = readFileSync(join(root, 'src/app/company/profile/page.tsx'), 'utf8');
const benefits = readFileSync(join(root, 'src/features/enterprise-pages/company-benefits-readiness-board.tsx'), 'utf8');

assert.match(shell, /href: '\/company\/profile'/);
assert.match(shell, /href: '\/company\/benefits'/);
assert.match(shell, /actionLabel: '查看准备状态'/);
assert.match(profile, /CompanyProfileBoard/);
assert.equal(existsSync(join(root, 'src/app/company/benefits/page.tsx')), true);
assert.match(benefits, /公司福利暂不支持保存/);
assert.doesNotMatch(benefits, /saveCompanyProfile|<Form|htmlType="submit"/);

console.log('enterprise company homepage basic and benefits verification passed');
