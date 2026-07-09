import assert from 'node:assert/strict';
import { createSmokeSteps } from '../scripts/disability-certification-smoke';
import {
  assertSourceIncludes,
  readWorkspaceFile,
} from './support/source-test-support';

function runSmokeRunnerContract() {
  const steps = createSmokeSteps({
    baseUrl: 'http://127.0.0.1:3001',
    runReview: false,
    pendingUserId: 'user-disability-dev-pending',
    approvedUserId: 'user-disability-dev-approved',
    adminAccountId: 'admin-disability-dev',
    auditTaskId: 'disability-certification-audit-dev-pending',
  });

  assert.deepEqual(
    steps.map((step) => step.name),
    [
      'health',
      'miniapp current pending',
      'miniapp current approved',
      'admin tasks',
      'admin detail',
      'admin logs',
      'admin status history',
    ],
  );
  assert.equal(steps.some((step) => step.method === 'POST'), false);

  const reviewSteps = createSmokeSteps({
    baseUrl: 'http://127.0.0.1:3001',
    runReview: true,
    pendingUserId: 'user-disability-dev-pending',
    approvedUserId: 'user-disability-dev-approved',
    adminAccountId: 'admin-disability-dev',
    auditTaskId: 'disability-certification-audit-dev-pending',
  });
  assert.equal(reviewSteps.some((step) => step.name === 'admin review approve'), true);
  assert.equal(reviewSteps.filter((step) => step.method === 'POST').length, 1);

  const smokeSource = readWorkspaceFile('apps/api/scripts/disability-certification-smoke.ts');
  assertSourceIncludes(
    smokeSource,
    ["process.argv.includes('--review')", 'unwrapSuccessData', 'assertRecord'],
    'disability certification smoke source',
  );
  assert.equal(smokeSource.includes('NUNYI_API_DEV_SEED_DISABILITY_CERTIFICATION'), false);
  assertSourceIncludes(
    smokeSource,
    ["'objectKey'", "'storageRef'", "'signature'", "'secret'", "'oss://'"],
    'disability certification smoke forbidden leak list',
  );
}

function main() {
  runSmokeRunnerContract();
  console.log('disability certification smoke runner contract passed');
}

void main();
