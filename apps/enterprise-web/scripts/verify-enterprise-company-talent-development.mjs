import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const adapter = readFileSync(join(root, 'src/features/enterprise-pages/company/company-profile-content-api-adapter.ts'), 'utf8');
const board = readFileSync(join(root, 'src/features/enterprise-pages/company-talent-development-board.tsx'), 'utf8');
const homepage = readFileSync(join(root, 'src/features/enterprise-pages/company-homepage-board.tsx'), 'utf8');
const page = readFileSync(join(root, 'src/app/(enterprise)/company/talent-development/page.tsx'), 'utf8');

assert.match(adapter, /requestEnterpriseApiData/);
assert.match(adapter, /'\/enterprise\/company\/profile\/content'/);
assert.match(adapter, /method: 'PATCH'/);
assert.match(board, /CompanyTalentDevelopmentDto/);
assert.match(board, /UpdateCompanyTalentDevelopmentRequestDto/);
assert.match(board, /companyTalentDevelopmentDisplayMeta/);
assert.match(board, /companyTalentDevelopmentDisplayMeta\.groups\.map/);
assert.match(board, /promotionCodes/);
assert.match(board, /incentiveCodes/);
assert.match(board, /trainingCodes/);
assert.match(board, /moreInfo/);
assert.match(board, /maxLength=\{500\}/);
assert.match(board, /talentDevelopment: groupInput\(field\)/);
assert.match(board, /const moreInfo = talentDevelopment\.moreInfo\?\.trim\(\) \|\| null/);
assert.match(board, /\{!canEdit \? <Alert type="info" showIcon message="当前账号仅可查看人才发展"/);
assert.match(board, /\{canEdit \?/);
assert.match(page, /session\.permissions\.includes\(EnterprisePermissionCode\.CompanyEdit\)/);
assert.match(homepage, /href="\/company\/talent-development"/);
assert.doesNotMatch(board, /company-onboarding|mock|roleCode|mainBusiness|companyIntroduction|saveCompanyTalentDevelopment/);

console.log('enterprise company talent development verification passed');
