import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const transport = readFileSync(join(root, 'src/features/enterprise-session/enterprise-api-transport.ts'), 'utf8');

assert.match(transport, /sessionContext\?\.companyId \?\? browserSession\?\.companyId/);
assert.match(transport, /sessionContext\?\.accountId \?\? browserSession\?\.accountId/);
assert.match(transport, /'x-enterprise-session-company-id': companyId/);
assert.match(transport, /'x-enterprise-session-account-id': accountId/);
assert.match(transport, /getEnterpriseBearerHeaders/);
assert.doesNotMatch(transport, /x-enterprise-session-role-code/);

console.log('enterprise transport scope header verification passed');
