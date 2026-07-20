import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const board = readFileSync(join(root, 'src/features/enterprise-pages/roles-management-board.tsx'), 'utf8');

assert.doesNotMatch(board, /PageSection|roleSummaries|roleReviewItems|权限复核|最近操作|EnterpriseAccessRecoveryActions/);
assert.doesNotMatch(board, /Popconfirm|handleDisableRole|handleDeleteRole|确认停用该角色|确认删除该角色/);
assert.match(board, /dataSource=\{roles\}/);
assert.match(board, /onClick=\{\(\) => void loadRoles\(\)\}/);
assert.match(board, /<Modal/);
assert.match(board, /open=\{Boolean\(editingRoleId\)\}/);
assert.match(board, /onOk=\{\(\) => void handleSaveRole\(\)\}/);
assert.match(board, /setPermissionValues\(row\.permissions\)/);
assert.match(board, /await saveEnterpriseRole\(/);
assert.match(board, /description=\{error\}/);

console.log('enterprise role page dialog edit verification passed');
