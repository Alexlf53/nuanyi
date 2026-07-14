import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();
const read = (file: string) => readFileSync(join(projectRoot, file), 'utf8');
const client = read('src/features/platform-pages/settings/admin-rbac-client.ts');
const handoff = read('../../docs/tasks/admin-web/handoffs/2026-07-14-admin-a05-custom-role-readiness-01.md');

for (const required of [
  "list: 'GET /api/v1/admin/settings/roles'",
  "detail: 'GET /api/v1/admin/settings/roles/:roleId'",
  "save: 'PUT /api/v1/admin/settings/roles/:roleId'",
]) {
  if (!client.includes(required)) {
    throw new Error(`Existing role API contract boundary is missing: ${required}`);
  }
}

for (const forbidden of ['createRole', 'disableRole', 'deleteRole', '/create', '/disable', '/delete']) {
  if (client.includes(forbidden)) {
    throw new Error(`Custom role lifecycle must stop until formal API exists: ${forbidden}`);
  }
}

for (const required of [
  'create/disable/delete',
  'protected-role',
  'account binding',
  'audit',
  'stop line',
]) {
  if (!handoff.includes(required)) {
    throw new Error(`Custom role API readiness checklist is incomplete: ${required}`);
  }
}

console.log('admin custom role readiness stop line passed');
