import assert from 'node:assert/strict';
import { isPersistenceDatabaseConfigured, resolvePersistenceMode } from '../src/modules/foundation/persistence/persistence-mode';
import { resolveJobPostingPersistenceMode } from '../src/modules/domain/jobs/job-posting.persistence';
import { resolveResumeLeadPersistenceMode } from '../src/modules/domain/applications/resume-lead.prisma-read-repository';

for (const mode of ['auto', 'memory', 'prisma'] as const) {
  const env = { NUNYI_API_PERSISTENCE_MODE: mode, DATABASE_URL: 'postgresql://test' };
  assert.equal(resolvePersistenceMode(env), mode);
  assert.equal(resolveJobPostingPersistenceMode(env), mode);
  assert.equal(resolveResumeLeadPersistenceMode(env), mode);
}

assert.equal(resolvePersistenceMode({}), 'auto');
assert.equal(isPersistenceDatabaseConfigured({}), false);
assert.equal(isPersistenceDatabaseConfigured({ DATABASE_URL: 'postgresql://test' }), true);
assert.throws(() => resolvePersistenceMode({ NUNYI_API_PERSISTENCE_MODE: 'invalid' }), /Unsupported/);

console.log('persistence mode contract passed');
