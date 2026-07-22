import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const layout = readFileSync(join(root, 'src/app/(enterprise)/layout.tsx'), 'utf8');
const protectedPage = readFileSync(join(root, 'src/features/enterprise-shell/protected-page.tsx'), 'utf8');
const transport = readFileSync(join(root, 'src/features/enterprise-session/enterprise-api-transport.ts'), 'utf8');
const session = readFileSync(join(root, 'src/features/enterprise-session/enterprise-session.ts'), 'utf8');
const jobsAdapter = readFileSync(join(root, 'src/features/enterprise-pages/jobs/job-management-adapter.ts'), 'utf8');

assert.match(layout, /redirect\('\/login'\)/);
assert.match(protectedPage, /redirect\('\/login'\)/);
assert.match(session, /export function clearEnterpriseSession\(\)/);
assert.match(session, /Max-Age=0/);
assert.match(transport, /const browserSession = sessionContext\?\.token \? undefined : readEnterpriseBrowserSession\(\);/);
assert.match(transport, /if \(error\.status !== 401 \|\| typeof window === 'undefined'\)/);
assert.match(transport, /clearEnterpriseSession\(\);[\s\S]*window\.location\.assign\('\/login'\)/);
assert.match(jobsAdapter, /createEnterpriseJobSessionContext\(session: EnterpriseSession\)/);
assert.doesNotMatch(transport, /x-enterprise-session-role-code/);

console.log('enterprise login route and jobs context guard passed');
