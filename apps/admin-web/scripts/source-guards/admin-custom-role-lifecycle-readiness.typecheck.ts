import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();
const read = (file: string) => readFileSync(join(projectRoot, file), 'utf8');
const roleClient = read('src/features/platform-pages/settings/admin-rbac-client.ts');
const rolesPage = read('src/features/platform-pages/settings/roles-page.tsx');

for (const required of [
  "list: 'GET /api/v1/admin/settings/roles'",
  "detail: 'GET /api/v1/admin/settings/roles/:roleId'",
  "save: 'PUT /api/v1/admin/settings/roles/:roleId'",
  "create: 'POST /api/v1/admin/settings/roles'",
  "updateStatus: 'PATCH /api/v1/admin/settings/roles/:roleId/status'",
  "delete: 'DELETE /api/v1/admin/settings/roles/:roleId'",
  'async create(',
  'async updateStatus(',
  'async delete(',
]) {
  if (!roleClient.includes(required)) {
    throw new Error(`Custom role lifecycle runtime contract is missing: ${required}`);
  }
}

for (const required of [
  'handleCreate',
  'handleUpdateRoleStatus',
  'handleDeleteRole',
  '新增角色',
  '编辑角色',
  '角色已删除',
]) {
  if (!rolesPage.includes(required)) {
    throw new Error(`Custom role lifecycle page flow is missing: ${required}`);
  }
}

for (const forbidden of ['mock', 'demo role', 'localStorage', 'sessionStorage']) {
  if (roleClient.includes(forbidden) || rolesPage.includes(forbidden)) {
    throw new Error(`Custom role lifecycle must not use fallback truth: ${forbidden}`);
  }
}

console.log('admin custom role lifecycle runtime boundary passed');
