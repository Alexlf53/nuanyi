import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const original = readFileSync(resolve(import.meta.dirname, 'rbac-session-seam-contract.test.ts'), 'utf8');
const entries = ['rbac-auth-session-contract.test.ts', 'rbac-route-guard-contract.test.ts', 'rbac-authorization-contract.test.ts'];
for (const entry of entries) {
  const source = readFileSync(resolve(import.meta.dirname, entry), 'utf8');
  assert.match(source, /RBAC_SESSION_SEAM_SUITE/);
  assert.match(source, /rbac-session-seam-contract/);
}
for (const suite of ['auth-session', 'route-guard', 'authorization']) {
  assert.match(original, new RegExp(`suite === '${suite}'`));
}
assert.match(original, /console\.log\('rbac session seam contract passed'\)/);
console.log('rbac session suite split guard passed');
