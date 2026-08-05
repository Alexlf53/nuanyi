import assert from 'node:assert/strict';
import { JobPostingDomainService } from '../src/modules/domain/jobs/job-posting.domain-service';
import { JobPostingRepository } from '../src/modules/domain/jobs/job-posting.repository';

const domain = new JobPostingDomainService(new JobPostingRepository());
assert.equal(domain.listAuditTasks({ keyword: '__missing_keyword__' }).items.length, 0);
console.log('admin job audit keyword pagination contract passed');
