import assert from 'node:assert/strict';
import { JobPostingDomainService } from '../src/modules/domain/jobs/job-posting.domain-service';
import { JobPostingRepository } from '../src/modules/domain/jobs/job-posting.repository';

const fallback = new JobPostingDomainService(new JobPostingRepository());
assert.deepEqual(fallback.listByCompany('company-with-no-jobs'), []);
console.log('enterprise job pagination contract passed');
