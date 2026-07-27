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
assert.match(client, /body: JSON\.stringify\(\{ roleName: role\.roleName, permissionCodes: role\.permissions \}\)/);
assert.match(client, /body: JSON\.stringify\(\{[\s\S]*roleName: input\.roleName,[\s\S]*permissionCodes: input\.permissionCodes,/);
assert.doesNotMatch(client, /roleId: input\.roleId/);
assert.match(client, /function getEnterpriseRbacSession\(\)/);
assert.match(client, /requestEnterpriseRbac<\{ deleted\?: boolean \} \| undefined>/);
const deleteRoleSection = client.match(/export async function deleteEnterpriseRole[\s\S]*?\n}\n/);
assert.ok(deleteRoleSection, 'enterprise RBAC client must keep deleteEnterpriseRole');
assert.doesNotMatch(deleteRoleSection[0], /toEnterpriseRoleRecord/);

console.info('enterprise RBAC API readback source verification passed');
