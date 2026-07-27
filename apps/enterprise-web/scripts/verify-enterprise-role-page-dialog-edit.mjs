import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const board = readFileSync(join(root, 'src/features/enterprise-pages/roles-management-board.tsx'), 'utf8');
const client = readFileSync(join(root, 'src/features/enterprise-pages/enterprise-rbac-client.ts'), 'utf8');

assert.doesNotMatch(board, /PageSection|roleSummaries|roleReviewItems|权限复核|最近操作|EnterpriseAccessRecoveryActions/);
assert.match(board, /<Popconfirm/);
assert.match(board, /await disableEnterpriseRole\(role\.key, getEnterpriseRbacSession\(\)\)/);
assert.match(board, /await deleteEnterpriseRole\(role\.key, getEnterpriseRbacSession\(\)\)/);
assert.match(board, /loading=\{actingRoleKey === `disable:\$\{row\.key\}`\}/);
assert.match(board, /loading=\{actingRoleKey === `delete:\$\{row\.key\}`\}/);
assert.match(board, /messageApi\.error\(getEnterpriseRoleActionErrorMessage\(caught\)\)/);
assert.match(board, /dataSource=\{roles\}/);
assert.match(board, /title="角色列表"/);
assert.match(board, /onClick=\{\(\) => openRoleModal\(\)\}/);
assert.match(board, /title=\{editingRoleId \? '编辑角色' : '新增角色'\}/);
assert.match(board, /name="roleName"/);
assert.match(board, /name="permissionCodes"/);
assert.match(board, /roleForm\.setFieldsValue\(\{[\s\S]*roleName: role\?\.name[\s\S]*permissionCodes: role\?\.permissions/);
assert.doesNotMatch(board, /label="角色编码"/);
assert.doesNotMatch(board, /name="roleId"/);
assert.match(client, /body: JSON\.stringify\(\{[\s\S]*roleName: input\.roleName,[\s\S]*permissionCodes: input\.permissionCodes,/);
assert.doesNotMatch(client, /roleId: input\.roleId/);
assert.doesNotMatch(board, /刷新角色/);
assert.match(board, /<Modal/);
assert.match(board, /open=\{roleModalOpen\}/);
assert.match(board, /onOk=\{\(\) => void roleForm\.submit\(\)\}/);
assert.match(board, /onClick=\{\(\) => openRoleModal\(row\)\}/);
assert.match(board, /await saveEnterpriseRole\(/);
assert.match(board, /await createEnterpriseRole\(/);
assert.doesNotMatch(board, /\bAlert\b|const \[error, setError\]/);
assert.match(board, /getEnterpriseListRequestErrorToast\(caught\)/);

console.log('enterprise role page dialog edit verification passed');
