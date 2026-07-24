import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const board = readFileSync(join(root, 'src/features/enterprise-pages/roles-management-board.tsx'), 'utf8');

assert.doesNotMatch(board, /PageSection|roleSummaries|roleReviewItems|权限复核|最近操作|EnterpriseAccessRecoveryActions/);
assert.match(board, /<Popconfirm/);
assert.match(board, /await disableEnterpriseRole\(role\.key, getEnterpriseRbacSession\(\)\)/);
assert.match(board, /await deleteEnterpriseRole\(role\.key, getEnterpriseRbacSession\(\)\)/);
assert.match(board, /loading=\{actingRoleKey === `disable:\$\{row\.key\}`\}/);
assert.match(board, /loading=\{actingRoleKey === `delete:\$\{row\.key\}`\}/);
assert.match(board, /messageApi\.error\(getEnterpriseRoleActionErrorMessage\(caught\)\)/);
assert.match(board, /dataSource=\{roles\}/);
assert.match(board, /title="角色列表"/);
assert.match(board, /setCreateModalOpen\(true\)/);
assert.match(board, /title="新增角色"/);
assert.doesNotMatch(board, /刷新角色/);
assert.match(board, /<Modal/);
assert.match(board, /open=\{Boolean\(editingRoleId\)\}/);
assert.match(board, /onOk=\{\(\) => void handleSaveRole\(\)\}/);
assert.match(board, /setPermissionValues\(row\.permissions\)/);
assert.match(board, /await saveEnterpriseRole\(/);
assert.match(board, /description=\{error\}/);

console.log('enterprise role page dialog edit verification passed');
