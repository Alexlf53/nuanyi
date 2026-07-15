import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const board = readFileSync(join(root, 'src/features/enterprise-pages/roles-management-board.tsx'), 'utf8');
const client = readFileSync(join(root, 'src/features/enterprise-pages/enterprise-rbac-client.ts'), 'utf8');
const apiController = readFileSync(join(root, '../api/src/modules/apps/enterprise/rbac/rbac.controller.ts'), 'utf8');
const apiService = readFileSync(join(root, '../api/src/modules/apps/enterprise/rbac/rbac.application-service.ts'), 'utf8');

assert.match(apiController, /@Post\('roles'\)/);
assert.match(apiController, /@Patch\('roles\/:roleId\/status'\)/);
assert.match(apiController, /@Delete\('roles\/:roleId'\)/);
assert.match(apiService, /throw new ConflictException\('受保护角色不允许停用'\)/);
assert.match(apiService, /throw new ConflictException\('受保护角色不允许删除'\)/);
assert.match(apiService, /throw new ConflictException\('已绑定账号的角色不允许删除'\)/);
assert.match(apiService, /return \{ deleted: true \}/);

assert.match(client, /method: 'POST'/);
assert.match(client, /enterpriseRbacEndpoints\.roleStatus\.replace\(':roleId', encodeURIComponent\(roleId\)\)/);
assert.match(client, /method: 'PATCH'/);
assert.match(client, /body: JSON\.stringify\(\{ roleStatus: 'disabled' \}\)/);
assert.match(client, /enterpriseRbacEndpoints\.roleDetail\.replace\(':roleId', encodeURIComponent\(roleId\)\)/);
assert.match(client, /method: 'DELETE'/);
assert.match(client, /requestEnterpriseRbac<\{ deleted\?: boolean \} \| undefined>/);

assert.match(board, /await createEnterpriseRole\(/);
assert.match(board, /messageApi\.success\('角色已新增并刷新列表。'\)/);
assert.match(board, /await disableEnterpriseRole\(role\.key, getEnterpriseRbacSession\(\)\)/);
assert.match(board, /messageApi\.success\('角色已停用并刷新列表。'\)/);
assert.match(board, /await deleteEnterpriseRole\(role\.key, getEnterpriseRbacSession\(\)\)/);
assert.match(board, /messageApi\.success\('角色已删除并刷新列表。'\)/);
assert.match(board, /若命中保留角色或已绑定账号保护，会直接展示真实失败提示。/);
assert.match(board, /messageApi\.error\(getEnterpriseRoleActionErrorMessage\(caught\)\)/);

console.log('enterprise role lifecycle runtime smoke source verification passed');
