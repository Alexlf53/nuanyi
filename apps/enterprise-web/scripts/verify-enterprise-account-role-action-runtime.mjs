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
assert.match(client, /maxRoleIds: 1/);
assert.match(client, /supportsMultipleRoleWrite: false/);
assert.match(client, /当前 API 仅支持保存 0 或 1 个角色/);
assert.match(client, /roles: EnterpriseAccountRoleApiDto\[]/);
assert.match(client, /getEnterpriseAccountRoles/);
assert.match(client, /replaceEnterpriseAccountRoles/);
assert.doesNotMatch(client, /assignRole: \{ method: 'POST'.+available: false/);

assert.match(board, /allowClear/);
assert.match(board, /清空后保存表示解绑当前角色/);
assert.match(board, /当前角色读回/);
assert.match(board, /roles\.some\(\(role\) => role\.roleName === '企业管理员'\)/);
assert.match(board, /roles\.map\(\(role\) => \(/);
assert.doesNotMatch(board, /role: account\.roleName/);

console.log('enterprise account role action runtime source verification passed');
