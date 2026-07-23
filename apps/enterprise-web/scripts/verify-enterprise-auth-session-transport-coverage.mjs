import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const transport = readFileSync('src/features/enterprise-session/enterprise-api-transport.ts', 'utf8');
const interview = readFileSync('src/features/enterprise-pages/interviews/interview-api-client.ts', 'utf8');
const clients = [
  'src/features/enterprise-pages/jobs/job-api-client.ts',
  'src/features/enterprise-pages/candidates/candidate-api-client.ts',
  'src/features/enterprise-pages/applications/delivery-api-client.ts',
  'src/features/enterprise-pages/interviews/interview-api-client.ts',
  'src/features/enterprise-pages/enterprise-rbac-client.ts',
  'src/features/enterprise-pages/company/company-onboarding-api-adapter.ts',
  'src/features/enterprise-pages/company/company-file-client.ts',
].map((path) => ({ path, source: readFileSync(path, 'utf8') }));

assert.match(transport, /requestEnterpriseApiData/);
assert.match(transport, /requestEnterpriseApiFile/);
assert.match(transport, /error\.status !== 401/);
assert.match(transport, /enterpriseLoginRecoveryStarted/);
assert.match(transport, /clearEnterpriseSession\(\)/);
assert.match(transport, /window\.location\.assign\('\/login'\)/);
assert.match(transport, /__resetEnterpriseLoginRecoveryForTests/);
assert.doesNotMatch(transport, /queueMicrotask\(/);
assert.doesNotMatch(transport, /x-enterprise-session-role-code/);
assert.match(interview, /requestEnterpriseApi/);
assert.doesNotMatch(interview, /fetch\(|resolveEnterpriseApiUrl\(|buildEnterpriseApiHeaders\(/);
for (const { path, source } of clients) {
  assert.match(source, /requestEnterpriseApi/, `${path} must use enterprise transport`);
  assert.doesNotMatch(source, /fetch\(/, `${path} must not issue direct fetch`);
}

console.log('enterprise auth session transport coverage guard passed');
