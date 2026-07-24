import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const adapter = readFileSync(join(root, 'src/features/enterprise-pages/company/company-profile-content-api-adapter.ts'), 'utf8');
const board = readFileSync(join(root, 'src/features/enterprise-pages/company-introduction-structure-board.tsx'), 'utf8');
const contentShell = readFileSync(join(root, 'src/features/enterprise-pages/company-content-shell.tsx'), 'utf8');
const page = readFileSync(join(root, 'src/app/(enterprise)/company/introduction/page.tsx'), 'utf8');

assert.match(adapter, /requestEnterpriseApiData/);
assert.match(adapter, /'\/enterprise\/company\/profile\/content'/);
assert.match(adapter, /method: 'PATCH'/);
assert.match(board, /CompanyIntroductionDto/);
assert.match(board, /UpdateCompanyIntroductionRequestDto/);
for (const field of ['tagline', 'overview', 'history', 'honors', 'culture']) {
  assert.match(board, new RegExp(`key: '${field}'`));
}
assert.match(board, /updateCompanyProfileContent\(\s*\{ introduction: input \}/);
assert.match(board, /tagline: introduction\.tagline\?\.trim\(\) \|\| null/);
assert.match(board, /overview: introduction\.overview\?\.trim\(\) \|\| null/);
assert.match(board, /history: introduction\.history\?\.trim\(\) \|\| null/);
assert.match(board, /honors: introduction\.honors\?\.trim\(\) \|\| null/);
assert.match(board, /culture: introduction\.culture\?\.trim\(\) \|\| null/);
assert.match(board, /applyIntroduction\(content\.introduction\)/);
assert.doesNotMatch(board, /savingField|saveField/);
assert.match(board, /enterprise-company-action-footer/);
assert.doesNotMatch(board, /size="large"/);
assert.match(board, /\{!canEdit \? <Alert type="info" showIcon message="当前账号仅可查看公司介绍"/);
assert.match(board, /\{canEdit \? \(/);
assert.match(page, /session\.permissions\.includes\(EnterprisePermissionCode\.CompanyEdit\)/);
assert.match(contentShell, /key: '\/company\/introduction'/);
assert.doesNotMatch(board, /mainBusiness|companyIntroduction|company-onboarding|mock|saveCompanyIntroduction/);

console.log('enterprise company introduction structure verification passed');
