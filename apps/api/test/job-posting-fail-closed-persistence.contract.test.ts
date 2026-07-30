import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

import { JobPostingErrorCode, JobPostingDomainError } from '../src/modules/domain/jobs/job-posting.errors';
import { createJobPostingPersistenceDecision } from '../src/modules/domain/jobs/job-posting.persistence';

const localStorePath = join(tmpdir(), `nuanyi-job-posting-store-${Date.now()}.json`);

const withoutDatabase = createJobPostingPersistenceDecision(undefined, {
  NUNYI_API_PERSISTENCE_MODE: 'auto',
  NUNYI_API_JOB_POSTING_STORE_FILE: localStorePath,
  NODE_ENV: 'development',
});
assert.equal(withoutDatabase.diagnostic.runtimeProvider, 'unavailable');
assert.equal(withoutDatabase.diagnostic.reason, '职位持久化需要 DATABASE_URL');
assert.throws(
  () => withoutDatabase.runtimeRepository.listPublished(),
  (error: unknown) => error instanceof JobPostingDomainError && error.code === JobPostingErrorCode.PersistenceUnavailable,
);
assert.equal(existsSync(localStorePath), false);

const incompletePrisma = createJobPostingPersistenceDecision({}, {
  NUNYI_API_PERSISTENCE_MODE: 'auto',
  DATABASE_URL: 'postgresql://job-contract:secret@localhost:5432/nuanyi',
  NODE_ENV: 'development',
});
assert.equal(incompletePrisma.diagnostic.runtimeProvider, 'unavailable');
assert.equal(incompletePrisma.diagnostic.reason, '职位持久化 Prisma 委托不可用');
assert.throws(
  () => incompletePrisma.runtimeRepository.listByCompany('company-contract'),
  (error: unknown) => error instanceof JobPostingDomainError && error.code === JobPostingErrorCode.PersistenceUnavailable,
);

const memoryOutsideTest = createJobPostingPersistenceDecision(undefined, {
  NUNYI_API_PERSISTENCE_MODE: 'memory',
  NODE_ENV: 'development',
});
assert.equal(memoryOutsideTest.diagnostic.runtimeProvider, 'unavailable');
assert.equal(memoryOutsideTest.diagnostic.reason, '内存职位存储仅允许测试环境显式启用');

const testMemory = createJobPostingPersistenceDecision(undefined, {
  NUNYI_API_PERSISTENCE_MODE: 'memory',
  NODE_ENV: 'test',
});
assert.equal(testMemory.diagnostic.runtimeProvider, 'memory');
const saved = testMemory.runtimeRepository.save({
  companyId: 'company-contract',
  companyName: '职位合同企业',
  publisherAccountId: 'account-contract',
  title: '测试职位',
  salaryMode: 'range',
  salaryMin: 5000,
  salaryMax: 7000,
  salaryMonths: 13,
  salaryRange: { min: 5000, max: 7000, months: 13 },
  headcount: 1,
  experienceRequirement: '不限',
  educationRequirement: '不限',
  tags: [],
  accessibilityTags: [],
  benefits: [],
  description: '职位持久化合同',
  city: '杭州市',
  address: '测试路 1 号',
  status: 'draft',
  rejectReason: null,
  createdAt: '2026-07-30T00:00:00.000Z',
  updatedAt: '2026-07-30T00:00:00.000Z',
  latestUpdatedAt: '2026-07-30T00:00:00.000Z',
});
assert.equal(testMemory.runtimeRepository.findById(saved.jobId)?.title, '测试职位');

console.log('job posting fail-closed persistence contract passed');
