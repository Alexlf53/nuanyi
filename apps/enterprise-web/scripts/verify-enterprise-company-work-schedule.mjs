import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const adapter = readFileSync(join(root, 'src/features/enterprise-pages/company/company-profile-content-api-adapter.ts'), 'utf8');
const board = readFileSync(join(root, 'src/features/enterprise-pages/company-work-schedule-board.tsx'), 'utf8');
const homepage = readFileSync(join(root, 'src/features/enterprise-pages/company-homepage-board.tsx'), 'utf8');
const page = readFileSync(join(root, 'src/app/(enterprise)/company/work-schedule/page.tsx'), 'utf8');

assert.match(adapter, /requestEnterpriseApiData/);
assert.match(adapter, /'\/enterprise\/company\/profile\/content'/);
assert.match(adapter, /method: 'PATCH'/);
assert.match(board, /CompanyWorkScheduleDto/);
assert.match(board, /companyOvertimePolicyOptions/);
assert.match(board, /companyRestScheduleOptions/);
assert.match(board, /companyWorkScheduleMinuteStep/);
assert.match(board, /isFiveMinuteTime/);
assert.match(board, /workStartTime: values\.workStartTime \|\| null/);
assert.match(board, /workEndTime: values\.workEndTime \|\| null/);
assert.match(board, /updateCompanyProfileContent\(\s*\{ workSchedule:/);
assert.match(board, /setFieldsValue/);
assert.doesNotMatch(board, /company-onboarding|mock|saveCompanyBenefits|saveCompanyIntroduction/);
assert.match(homepage, /href="\/company\/work-schedule"/);
assert.match(page, /CompanyWorkScheduleBoard/);
assert.match(page, /session\.permissions\.includes\(EnterprisePermissionCode\.CompanyEdit\)/);
assert.match(board, /canEdit: boolean/);
assert.match(board, /onFinish=\{canEdit \? saveWorkSchedule : undefined\}/);
assert.match(board, /\{!canEdit \? <Alert type="info" showIcon message="当前账号仅可查看工作时间"/);
assert.match(board, /\{canEdit \? \(/);
assert.match(board, /保存工作时间/);

console.log('enterprise company work schedule verification passed');
