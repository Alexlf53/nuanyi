import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const client = readFileSync(join(root, 'src/features/enterprise-pages/enterprise-rbac-client.ts'), 'utf8');
const board = readFileSync(join(root, 'src/features/enterprise-pages/accounts-management-board.tsx'), 'utf8');

for (const field of ['accountId', 'name', 'phone', 'roleName', 'scopeLabel', 'statusLabel', 'lastActiveAtLabel']) {
  assert.match(client, new RegExp(`responseFields:.*${field}|${field}: string`));
}
for (const field of ['name', 'phone', 'roleCode']) {
  assert.match(client, new RegExp(`requestFields:.*${field}`));
}
assert.match(client, /initialPasswordOwnedByApi: true/);
for (const action of ['assignRole', 'enable', 'disable', 'resetPassword']) {
  assert.match(client, new RegExp(`${action}: \{`));
  assert.match(client, new RegExp(`${action}:[^\\n]+available: false`));
}
assert.match(board, /enterpriseAccountUiContract/);
assert.doesNotMatch(board, /const accountRows|mockAccount/);
assert.doesNotMatch(board, /mustChangePassword|nextPassword|123456/);

console.log('enterprise account UI contract readiness source verification passed');
