import assert from 'node:assert/strict';
import { readWorkspaceFile } from './support/source-test-support';

function assertJobPostingPersistenceFailsClosedWithoutStoreFileOverride() {
  const persistenceSource = readWorkspaceFile('apps/api/src/modules/domain/jobs/job-posting.persistence.ts');

  assert.equal(
    persistenceSource.includes('NUNYI_API_JOB_POSTING_STORE_FILE'),
    false,
    'job posting persistence must not expose a local JSON store override',
  );
  assert.equal(
    persistenceSource.includes("api-job-posting-store.json"),
    false,
    'job posting persistence must not contain a default local JSON path',
  );
}

function assertDefaultSeedOnlyRunsInExplicitTestMemoryMode() {
  const seedSource = readWorkspaceFile('apps/api/src/modules/dev/default-dev-acceptance-seed.ts');

  assert.equal(
    seedSource.includes("process.env.NUNYI_API_PERSISTENCE_MODE !== 'memory'"),
    true,
    'default dev seed should require explicit test memory mode',
  );
  assert.equal(
    seedSource.includes('seedDefaultDevAcceptanceData'),
    true,
    'default dev seed should still expose its explicit test helper',
  );
}

function runJobDemoDataResetRunbookContract() {
  assertJobPostingPersistenceFailsClosedWithoutStoreFileOverride();
  assertDefaultSeedOnlyRunsInExplicitTestMemoryMode();
}

runJobDemoDataResetRunbookContract();
console.log('job demo data reset runbook contract passed');
