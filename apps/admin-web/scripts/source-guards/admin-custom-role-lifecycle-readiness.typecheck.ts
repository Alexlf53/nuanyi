import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();
const read = (file: string) => readFileSync(join(projectRoot, file), 'utf8');
const settingsRoot = join(projectRoot, 'src/features/platform-pages/settings');
const roleClient = read('src/features/platform-pages/settings/admin-rbac-client.ts');
const roleController = read('../../apps/api/src/modules/apps/admin/rbac/rbac.controller.ts');

if (existsSync(join(settingsRoot, 'accounts-page.tsx')) || existsSync(join(settingsRoot, 'admin-account-client.ts'))) {
  throw new Error('Account lifecycle must remain hidden without a formal account API.');
}

for (const forbidden of ['createRole', 'disableRole', 'deleteRole', '/create', '/disable', '/delete']) {
  if (roleClient.includes(forbidden) || roleController.includes(forbidden)) {
    throw new Error(`Custom role lifecycle API is present without readiness review: ${forbidden}`);
  }
}

for (const required of [
  "list: 'GET /api/v1/admin/settings/roles'",
  "detail: 'GET /api/v1/admin/settings/roles/:roleId'",
  "save: 'PUT /api/v1/admin/settings/roles/:roleId'",
]) {
  if (!roleClient.includes(required)) {
    throw new Error(`Existing role readback contract is missing: ${required}`);
  }
}

const handoff = read('../../docs/tasks/admin-web/handoffs/2026-07-14-admin-a05-custom-role-lifecycle-readiness-02.md');
for (const required of ['create/disable/delete', 'protected-role', 'account binding', 'audit', 'stop line']) {
  if (!handoff.includes(required)) {
    throw new Error(`Lifecycle contract checklist is incomplete: ${required}`);
  }
}

console.log('admin custom role lifecycle readiness stop line passed');
