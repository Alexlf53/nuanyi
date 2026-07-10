import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../src/${path}`, import.meta.url), 'utf8');
const accountsPage = read('features/enterprise-pages/accounts-management-board.tsx');
const rolesPage = read('features/enterprise-pages/roles-management-board.tsx');
const client = read('features/enterprise-pages/enterprise-rbac-client.ts');

for (const page of [accountsPage, rolesPage]) {
  assert.doesNotMatch(page, /getMockRoleFromPhone|getEnterpriseSessionFromClient/);
  assert.match(page, /getEnterpriseRbacSession/);
}

assert.doesNotMatch(accountsPage, /const accountRows/);
assert.match(client, /body: JSON\.stringify\(\{ permissionCodes: role\.permissions \}\)/);
assert.match(client, /function getEnterpriseRbacSession\(\)/);

console.info('enterprise RBAC API readback source verification passed');
