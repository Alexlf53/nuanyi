import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const adapter = readFileSync(join(root, 'src/features/enterprise-pages/company/company-profile-content-api-adapter.ts'), 'utf8');
const board = readFileSync(join(root, 'src/features/enterprise-pages/company-benefits-dictionary-board.tsx'), 'utf8');
const contentShell = readFileSync(join(root, 'src/features/enterprise-pages/company-content-shell.tsx'), 'utf8');
const page = readFileSync(join(root, 'src/app/(enterprise)/company/benefits/page.tsx'), 'utf8');

assert.match(adapter, /requestEnterpriseApiData/);
assert.match(adapter, /'\/enterprise\/company\/profile\/content'/);
assert.match(adapter, /method: 'PATCH'/);
assert.match(board, /companyBenefitDisplayMeta/);
assert.match(board, /companyBenefitDisplayMeta\.groups/);
assert.match(board, /companyBenefitDisplayMeta\.maxSelectedItems/);
assert.match(board, /最多可选择 \$\{companyBenefitDisplayMeta\.maxSelectedItems\} 项福利待遇/);
assert.match(board, /updateCompanyProfileContent\(\s*\{ benefitCodes \}/);
assert.match(board, /applyBenefits\(content\.benefitCodes\)/);
assert.match(board, /enterprise-company-choice/);
assert.match(board, /清空/);
assert.match(board, />保存<\/Button>/);
assert.match(board, /disabled=\{!canEdit\}/);
assert.match(board, /enterprise-company-action-footer/);
assert.match(page, /session\.permissions\.includes\(EnterprisePermissionCode\.CompanyEdit\)/);
assert.match(board, /\{!canEdit \? <Alert type="info" showIcon message="当前账号仅可查看福利待遇"/);
assert.match(board, /\{canEdit \? <div className="enterprise-company-action-footer"/);
assert.match(contentShell, /key: '\/company\/benefits'/);
assert.doesNotMatch(board, /company-onboarding|mock|saveCompanyBenefits|五险一金|交通补助|insurance|compensation|living/);

console.log('enterprise company benefits dictionary verification passed');
