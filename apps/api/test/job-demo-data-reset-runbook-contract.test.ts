import assert from 'node:assert/strict';
import { readWorkspaceFile } from './support/source-test-support';

function assertJobPostingPersistenceSeamSupportsStoreFileOverride() {
  const persistenceSource = readWorkspaceFile('apps/api/src/modules/domain/jobs/job-posting.persistence.ts');

  assert.equal(
    persistenceSource.includes('NUNYI_API_JOB_POSTING_STORE_FILE'),
    true,
    'job posting persistence seam should support store file override for demo reset/snapshot runbook',
  );
  assert.equal(
    persistenceSource.includes("join(process.cwd(), 'tmp', 'api-job-posting-store.json')"),
    true,
    'job posting persistence seam should document the default dev file path',
  );
}

function assertDefaultSeedStillMakesFreshStoreUsable() {
  const seedSource = readWorkspaceFile('apps/api/src/modules/dev/default-dev-acceptance-seed.ts');

  assert.equal(
    seedSource.includes('if (this.configService.databaseUrl)'),
    true,
    'default dev seed should stay gated to non-database mode',
  );
  assert.equal(
    seedSource.includes('seedDefaultDevAcceptanceData'),
    true,
    'default dev seed should still populate a fresh local demo store',
  );
}

function assertRunbookUsesNonDestructiveStoreSwitch() {
  const runbook = readWorkspaceFile('docs/tasks/api/job-demo-data-reset-runbook.md');

  assert.equal(runbook.includes('NUNYI_API_JOB_POSTING_STORE_FILE'), true);
  assert.equal(runbook.includes('tmp/job-demo-snapshots'), true);
  assert.equal(runbook.includes('cp tmp/api-job-posting-store.json'), true);
  assert.equal(runbook.includes('pnpm --filter @nuanyi/api smoke:job-demo-closeout'), true);
  assert.equal(runbook.includes('/api/v1/health'), true);
  assert.equal(runbook.includes('rm -rf'), false);
  assert.equal(runbook.includes('Remove-Item -Recurse'), false);
}

function runJobDemoDataResetRunbookContract() {
  assertJobPostingPersistenceSeamSupportsStoreFileOverride();
  assertDefaultSeedStillMakesFreshStoreUsable();
  assertRunbookUsesNonDestructiveStoreSwitch();
}

runJobDemoDataResetRunbookContract();
console.log('job demo data reset runbook contract passed');
