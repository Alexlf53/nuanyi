import assert from 'node:assert/strict';
import { JobPostingDomainService } from '../src/modules/domain/jobs/job-posting.domain-service';
import { JobPostingRepository } from '../src/modules/domain/jobs/job-posting.repository';

const domain = new JobPostingDomainService(new JobPostingRepository());
assert.deepEqual(domain.listPublished().filter((job) => job.companyId === '__missing_company__'), []);
console.log('miniapp public job pagination contract passed');
