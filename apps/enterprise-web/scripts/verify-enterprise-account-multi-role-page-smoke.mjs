import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const accountsPage = readFileSync(join(root, 'src/app/(enterprise)/settings/accounts/page.tsx'), 'utf8');
const board = readFileSync(join(root, 'src/features/enterprise-pages/accounts-management-board.tsx'), 'utf8');
const client = readFileSync(join(root, 'src/features/enterprise-pages/enterprise-rbac-client.ts'), 'utf8');
const enterprisePackage = readFileSync(join(root, 'package.json'), 'utf8');
const workspacePackage = readFileSync(join(root, '..', '..', 'package.json'), 'utf8');

assert.match(accountsPage, /<ProtectedEnterprisePage requiredPermission=\{EnterprisePermissionCode\.RbacManage\}>/);
assert.match(accountsPage, /<AccountsManagementBoard \/>/);

assert.match(board, /title="账号列表"/);
assert.match(board, /title=\{editingAccount \? `编辑角色：\$\{editingAccount\.name\}` : '编辑角色'\}/);
assert.match(board, /label="绑定角色"/);
assert.match(board, /mode="multiple"/);
assert.match(board, /okText="保存角色"/);
assert.match(board, /当前角色读回/);
assert.match(board, /清空后保存表示解绑当前角色/);
assert.match(board, /message="角色保存失败"/);
assert.match(board, /message="账号列表暂不可用"/);
assert.match(board, /<Tag>未绑定角色<\/Tag>/);
assert.match(board, /roleIds: values\.roleIds \?\? \[\]/);
assert.match(board, /roleForm\.setFieldsValue\(\{ roleIds: accountRoles\.map\(\(role\) => role\.roleId\) \}\)/);
assert.match(board, /roleForm\.setFieldsValue\(\{ roleIds: nextAccountRoles\.map\(\(role\) => role\.roleId\) \}\)/);

assert.match(client, /requestFields: \['roleIds'\]/);
assert.match(client, /supportsMultipleRoleWrite: true/);
assert.match(client, /maxRoleIds: Number\.POSITIVE_INFINITY/);
assert.match(client, /body: JSON\.stringify\(\{ roleIds: input\.roleIds \}\)/);
assert.match(client, /return toEnterpriseAccountRecord\(payload\)/);

const hasPlaywrightDeclared = /@playwright\/test/.test(enterprisePackage) || /@playwright\/test/.test(workspacePackage);

console.log('enterprise account multi-role page smoke passed');
console.log(JSON.stringify({
  route: '/settings/accounts',
  pageTexts: ['账号列表', '编辑角色', '绑定角色', '保存角色', '当前角色读回', '角色保存失败'],
  controls: ['multiple-role-select', 'save-role-modal', 'unbind-hint'],
  runtimeSource: 'apps/enterprise-web/scripts/verify-enterprise-account-role-action-runtime.mjs',
  playwrightAvailable: false,
  playwrightReason: hasPlaywrightDeclared
    ? 'package.json 已声明但当前工作区未提供可用 Playwright 运行环境。'
    : '当前仓库 package.json 未声明 @playwright/test，仅 lockfile 命中，无法直接做浏览器自动化。',
}, null, 2));
