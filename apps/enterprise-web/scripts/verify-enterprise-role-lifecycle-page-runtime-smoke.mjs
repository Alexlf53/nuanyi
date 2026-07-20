import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
async function detectPlaywright() {
  try {
    await import('@playwright/test');
    return { available: true, reason: null };
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    return { available: false, reason };
  }
}

function assertRolesPageSurface() {
  const page = readFileSync(join(root, 'src/app/(enterprise)/settings/roles/page.tsx'), 'utf8');
  const board = readFileSync(join(root, 'src/features/enterprise-pages/roles-management-board.tsx'), 'utf8');

  assert.match(page, /<ProtectedEnterprisePage requiredPermission=\{EnterprisePermissionCode\.RbacManage\}>/);
  assert.match(page, /<RolesManagementBoard \/>/);
  assert.match(board, /新增角色/);
  assert.match(board, /确认停用该角色？/);
  assert.match(board, /确认删除该角色？/);
  assert.match(board, /若命中保留角色或已绑定账号保护，会直接展示真实失败提示。/);
  assert.match(board, /messageApi\.success\('角色已新增并刷新列表。'\)/);
  assert.match(board, /messageApi\.success\('角色已停用并刷新列表。'\)/);
  assert.match(board, /messageApi\.success\('角色已删除并刷新列表。'\)/);
}

async function main() {
  assertRolesPageSurface();
  const playwright = await detectPlaywright();

  console.log('enterprise role lifecycle page surface smoke passed');
  console.log(JSON.stringify({
    route: '/settings/roles',
    pageTexts: ['新增角色', '停用', '删除', '真实失败提示'],
    runtimeSmokeCommand: 'pnpm exec tsx --tsconfig apps/api/tsconfig.json apps/api/test/enterprise-role-lifecycle-contract.test.ts',
    playwrightAvailable: playwright.available,
    playwrightReason: playwright.reason,
    note: playwright.available
      ? '本地具备 Playwright 依赖，可继续补浏览器自动化。'
      : '当前仓库未安装 @playwright/test，本轮以页面入口文案校验作为页面级 verify，并配合真实 API contract smoke 完成可执行验收。',
  }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
