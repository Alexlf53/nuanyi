import assert from 'node:assert/strict';
import { createDemoEmptyResetSmokeSteps } from '../scripts/demo-empty-reset-smoke';
import {
  assertPackageScriptEntry,
  assertSourceIncludes,
  readWorkspaceFile,
} from './support/source-test-support';

function runSmokeRunnerContract() {
  const steps = createDemoEmptyResetSmokeSteps();

  assert.deepEqual(
    steps.map((step) => step.name),
    [
      'health',
      'admin company onboarding list empty',
      'admin job audit list empty',
      'miniapp public jobs list empty',
      'admin disability audit list empty',
      'enterprise jobs list empty',
    ],
  );
  assert.equal(steps.every((step) => step.method === 'GET'), true);
}

function runSmokeSourceContract() {
  const smokeSource = readWorkspaceFile('apps/api/scripts/demo-empty-reset-smoke.ts');

  assertSourceIncludes(
    smokeSource,
    [
    "NUNYI_API_DISABLE_DEFAULT_DEV_SEED: '1'",
    "NUNYI_API_JOB_POSTING_RUNTIME_PROVIDER: 'devFile'",
    "NUNYI_API_DEV_SEED_DISABILITY_CERTIFICATION: '0'",
    'NUNYI_API_JOB_POSTING_STORE_FILE',
    'admin company onboarding list empty',
    'admin/disability-certification-audit-tasks?page=1&pageSize=20',
    'enterprise/jobs?page=1&pageSize=20',
    '注意：这是演示空态 smoke，不代表生产化闭环。',
    ],
    'demo empty reset smoke source',
  );

  assert.equal(smokeSource.includes('rm -rf'), false);
}

function runRunbookDocContract() {
  const packageJson = readWorkspaceFile('apps/api/package.json');

  assertPackageScriptEntry(packageJson, 'smoke:demo-empty-reset', 'tsx scripts/demo-empty-reset-smoke.ts');
}

function main() {
  runSmokeRunnerContract();
  runSmokeSourceContract();
  runRunbookDocContract();
  console.log('demo empty reset smoke runner contract passed');
}

void main();
