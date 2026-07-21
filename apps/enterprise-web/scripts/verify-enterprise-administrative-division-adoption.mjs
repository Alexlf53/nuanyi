import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const adapter = readFileSync(join(root, 'src/features/enterprise-pages/company/administrative-division-api-adapter.ts'), 'utf8');
const cascader = readFileSync(join(root, 'src/features/enterprise-pages/company/administrative-division-cascader.tsx'), 'utf8');
const company = readFileSync(join(root, 'src/features/enterprise-pages/company/basic-info-card.tsx'), 'utf8');
const jobs = readFileSync(join(root, 'src/features/enterprise-pages/jobs-management-board.addresses.tsx'), 'utf8');
const constants = readFileSync(join(root, 'src/features/enterprise-pages/company/company-onboarding-constants.ts'), 'utf8');

assert.match(adapter, /requestEnterpriseApiData/);
assert.match(adapter, /\/dictionaries\/administrative-divisions/);
assert.match(adapter, /divisionCache/);
assert.match(cascader, /getAdministrativeDivisions\(target\.value\)/);
assert.match(cascader, /resolveNames/);
assert.match(cascader, /resolveRequestId/);
assert.match(cascader, /requestId !== resolveRequestId\.current/);
assert.match(cascader, /当前注册地址无法通过行政区划字典解析/);
assert.match(cascader, /当前注册地址：\{value\.join\(' \/ '\)\}/);
assert.match(cascader, /if \(names\.length !== 3\) return/);
assert.doesNotMatch(cascader, /catch\(\(\) => setCodePath\(undefined\)\)/);
assert.match(cascader, /map\(\(item\) => item\.label\)/);
assert.match(company, /AdministrativeDivisionCascader/);
assert.match(jobs, /AdministrativeDivisionCascader/);
assert.doesNotMatch(constants, /regionCascaderOptions/);
assert.doesNotMatch(cascader, /浙江省|杭州市|西湖区/);

console.log('enterprise administrative division adoption verification passed');
