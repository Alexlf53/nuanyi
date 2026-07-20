import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const board = readFileSync(join(root, 'src/features/enterprise-pages/accounts-management-board.tsx'), 'utf8');
const navigation = readFileSync(join(root, 'src/features/navigation/enterprise-navigation.ts'), 'utf8');

assert.match(navigation, /label: '账号管理'/);
assert.doesNotMatch(navigation, /label: '账号与管理'/);
assert.doesNotMatch(board, /PageSection|accountSummaries|accountReminderItems|权限提醒|最近操作|EnterpriseAccessRecoveryActions/);
assert.doesNotMatch(board, /enterpriseAccountUiContract\.resetPassword\.available|enterpriseAccountUiContract\.disable\.available|重置密码/);
assert.match(board, /dataSource=\{accounts\}/);
assert.match(board, /form=\{filterForm\}/);
assert.match(board, /新增账号/);
assert.match(board, /onClick=\{\(\) => void openRoleModal\(row\)\}/);
assert.match(board, /<Tag color=\{accountStatusColorMap\[status\]\}>\{status\}<\/Tag>/);
assert.match(board, /description=\{error\}/);

console.log('enterprise account page simplify verification passed');
