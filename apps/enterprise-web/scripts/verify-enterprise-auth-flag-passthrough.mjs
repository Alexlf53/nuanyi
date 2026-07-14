import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const session = readFileSync(join(root, 'src/features/enterprise-session/enterprise-session.ts'), 'utf8');
const authClient = readFileSync(join(root, 'src/features/enterprise-session/enterprise-auth-client.ts'), 'utf8');

for (const source of [session, authClient]) {
  assert.match(source, /mustChangePassword/);
  assert.doesNotMatch(source, /localStorage/);
}

assert.match(session, /mustChangePassword: parsed\.mustChangePassword/);
assert.match(authClient, /typeof \(value as Partial<EnterpriseAuthSession>\)\.mustChangePassword !== 'boolean'/);
assert.doesNotMatch(session, /mustChangePassword\s*:\s*(true|false)/);
assert.doesNotMatch(authClient, /roleCode.*mustChangePassword|mustChangePassword.*roleCode/);

console.log('enterprise auth flag passthrough source verification passed');
