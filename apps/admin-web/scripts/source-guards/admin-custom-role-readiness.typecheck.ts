import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();
const read = (file: string) => readFileSync(join(projectRoot, file), 'utf8');
const client = read('src/features/platform-pages/settings/admin-rbac-client.ts');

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

console.log('admin custom role readiness stop line passed');
