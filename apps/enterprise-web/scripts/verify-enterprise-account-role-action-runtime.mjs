import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const client = readFileSync(join(root, 'src/features/enterprise-pages/enterprise-rbac-client.ts'), 'utf8');
const board = readFileSync(join(root, 'src/features/enterprise-pages/accounts-management-board.tsx'), 'utf8');

assert.match(client, /accountRoles: '\/api\/v1\/enterprise\/accounts\/:accountId\/roles'/);
assert.match(client, /requestFields: \['roleIds'\]/);
assert.match(client, /body: JSON\.stringify\(\{ roleIds: input\.roleIds \}\)/);
assert.match(client, /maxRoleIds: Number\.POSITIVE_INFINITY/);
assert.match(client, /supportsMultipleRoleWrite: true/);
assert.match(client, /可同时绑定多个角色。/);
assert.doesNotMatch(client, /当前接口暂不支持一次保存多个角色/);
assert.match(client, /roles: EnterpriseAccountRoleApiDto\[]/);
assert.match(client, /getEnterpriseAccountRoles/);
assert.match(client, /replaceEnterpriseAccountRoles/);
assert.doesNotMatch(client, /assignRole: \{ method: 'POST'.+available: false/);

assert.match(board, /mode="multiple"/);
assert.match(board, /roleIds: values\.roleIds \?\? \[\]/);
assert.match(board, /roleIds: accountRoles\.map\(\(role\) => role\.roleId\)/);
assert.match(board, /roleIds: nextAccountRoles\.map\(\(role\) => role\.roleId\)/);
assert.match(board, /nextAccounts\.find\(\(account\) => account\.key === editingAccount\.key\)/);
assert.match(board, /allowClear/);
assert.match(board, /清空后保存表示解绑当前角色/);
assert.match(board, /当前角色读回/);
assert.match(board, /roles\.some\(\(role\) => role\.roleName === '企业管理员'\)/);
assert.match(board, /roles\.map\(\(role\) => \(/);
assert.doesNotMatch(board, /role: account\.roleName/);

console.log('enterprise account role action runtime source verification passed');
