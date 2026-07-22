import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { JobPostingDomainService } from '../src/modules/domain/jobs/job-posting.domain-service';
import { JobPostingRepository } from '../src/modules/domain/jobs/job-posting.repository';

const application = readFileSync(resolve(import.meta.dirname, '../src/modules/apps/enterprise/jobs/job-posting.application-service.ts'), 'utf8');
const controller = readFileSync(resolve(import.meta.dirname, '../src/modules/apps/enterprise/jobs/job-posting.controller.ts'), 'utf8');
const repository = readFileSync(resolve(import.meta.dirname, '../src/modules/domain/jobs/job-posting.prisma-repository.ts'), 'utf8');
const sharedContracts = readFileSync(resolve(import.meta.dirname, '../../../packages/shared-kernel/src/contracts/index.ts'), 'utf8');

assert.match(controller, /EnterpriseJobPostingListQuery/);
assert.match(sharedContracts, /interface EnterpriseJobPostingListQueryDto/);
assert.match(sharedContracts, /interface EnterpriseJobPostingListDto/);
assert.match(application, /listByCompanyPageRuntime/);
assert.match(repository, /companyId: input\.companyId/);
assert.match(repository, /createCompanyJobWhere/);
assert.match(repository, /orderBy: \[\{ updatedAt: 'desc' \}/);
assert.match(repository, /skip: \(input\.page - 1\) \* input\.pageSize/);
assert.match(repository, /take: input\.pageSize/);
assert.match(repository, /job\.count\(\{ where \}\)/);
assert.match(repository, /job\.groupBy/);

const fallback = new JobPostingDomainService(new JobPostingRepository());
assert.deepEqual(fallback.listByCompany('company-with-no-jobs'), []);
console.log('enterprise job pagination contract passed');
