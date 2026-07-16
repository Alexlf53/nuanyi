import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const rbacClient = readFileSync(join(root, 'src/features/enterprise-pages/enterprise-rbac-client.ts'), 'utf8');
const transport = readFileSync(join(root, 'src/features/enterprise-session/enterprise-api-transport.ts'), 'utf8');

assert.match(rbacClient, /accounts: '\/enterprise\/accounts'/);
assert.doesNotMatch(rbacClient, /\/api\/v1\/enterprise\//);
assert.match(rbacClient, /requestEnterpriseApiData/);
assert.match(transport, /return enterpriseApiBaseUrl \? `\$\{enterpriseApiBaseUrl\}\$\{apiPath\}` : `\/api\/v1\$\{apiPath\}`;/);

console.log('enterprise RBAC transport URL verification passed');
