import assert from 'node:assert/strict';
import { createDemoCloseoutSmokeSteps } from '../scripts/job-demo-closeout-smoke';
import {
  assertPackageScriptEntry,
  assertSourceIncludes,
  readWorkspaceFile,
} from './support/source-test-support';

function runSmokeRunnerContract() {
  const steps = createDemoCloseoutSmokeSteps({
    baseUrl: 'http://127.0.0.1:3001',
    titlePrefix: '职位闭环演示',
    city: '杭州市',
  });

  assert.deepEqual(
    steps.map((step) => step.name),
    [
      'health',
      'enterprise create draft',
      'enterprise submit audit',
      'admin approve audit',
      'enterprise publish job',
      'admin audit list all',
      'admin audit list approved',
      'miniapp public list',
      'miniapp public detail',
    ],
  );
  assert.equal(steps.filter((step) => step.method === 'POST').length, 4);
  assert.equal(steps.some((step) => step.method === 'GET'), true);

  const smokeSource = readWorkspaceFile('apps/api/scripts/job-demo-closeout-smoke.ts');
  assertSourceIncludes(
    smokeSource,
    [
      "process.env.NUNYI_API_SMOKE_BASE_URL ?? 'http://127.0.0.1:3001'",
      '演示 smoke 自检通过',
      '不代表生产化闭环',
      'runStep(',
    ],
    'job demo closeout smoke source',
  );
}

function runSmokeDocReferencesContract() {
  const smokeDoc = readWorkspaceFile('docs/tasks/api/job-demo-closeout-smoke.md');

  assert.equal(smokeDoc.includes('pnpm --filter @nuanyi/api exec tsx scripts/job-demo-closeout-smoke.ts'), true);
  assert.equal(smokeDoc.includes('pnpm --filter @nuanyi/api smoke:job-demo-closeout'), true);
  assert.equal(smokeDoc.includes('演示 smoke，不代表生产化闭环'), true);
  assert.equal(smokeDoc.includes('/api/v1/admin/job-posting-audit-tasks?status=approved'), true);
  assert.equal(smokeDoc.includes('/api/v1/miniapp/jobs/:jobId'), true);
}

function runPackageScriptContract() {
  const packageJson = readWorkspaceFile('apps/api/package.json');

  assertPackageScriptEntry(packageJson, 'smoke:job-demo-closeout', 'tsx scripts/job-demo-closeout-smoke.ts');
}

function main() {
  runSmokeRunnerContract();
  runSmokeDocReferencesContract();
  runPackageScriptContract();
  console.log('job demo closeout smoke runner contract passed');
}

void main();
