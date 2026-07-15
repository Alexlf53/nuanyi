import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { EnterpriseAccountRoleDialogRequestGuard } from '../src/features/enterprise-pages/account-role-dialog-request-guard.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const boardPath = join(root, 'src/features/enterprise-pages/accounts-management-board.tsx');
const guard = new EnterpriseAccountRoleDialogRequestGuard();

const accountA = guard.open('account-a');
const accountB = guard.open('account-b');
let roleFormValue = [];

function applyReadback(request, roleIds) {
  if (guard.isCurrent(request)) {
    roleFormValue = roleIds;
  }
}

applyReadback(accountB, ['role-b']);
applyReadback(accountA, ['role-a']);

assert.equal(guard.isCurrent(accountA), false, 'A 的迟到读回不得更新 B 的弹窗');
assert.equal(guard.isCurrent(accountB), true, 'B 的读回仍是当前弹窗');
assert.deepEqual(roleFormValue, ['role-b'], 'A 的迟到读回不得覆盖 B 的角色表单');

guard.close();
assert.equal(guard.isCurrent(accountB), false, '关闭弹窗后不得再提交迟到读回');

const board = readFileSync(boardPath, 'utf8');
assert.match(board, /roleDialogRequestGuardRef\.current\.open\(account\.key\)/);
assert.match(board, /roleDialogRequestGuardRef\.current\.isCurrent\(request\)/);
assert.match(board, /roleDialogRequestGuardRef\.current\.close\(\)/);

console.log('enterprise account role dialog race verification passed');
