import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { JobPostingDomainService } from '../src/modules/domain/jobs/job-posting.domain-service';
import { JobPostingRepository } from '../src/modules/domain/jobs/job-posting.repository';

const application = readFileSync(resolve(import.meta.dirname, '../src/modules/apps/miniapp/jobs/job-posting.application-service.ts'), 'utf8');
const repository = readFileSync(resolve(import.meta.dirname, '../src/modules/domain/jobs/job-posting.prisma-repository.ts'), 'utf8');
const dto = readFileSync(resolve(import.meta.dirname, '../src/modules/apps/miniapp/jobs/job-posting.dto.ts'), 'utf8');
const sharedContracts = readFileSync(resolve(import.meta.dirname, '../../../packages/shared-kernel/src/contracts/index.ts'), 'utf8');

assert.match(dto, /MiniappJobPostingQueryDto/);
assert.match(application, /toPublicSearchQuery/);
assert.match(application, /readPublishedJobs/);
assert.match(application, /toPageResponse/);
assert.match(application, /query\.sort/);
assert.match(application, /query\.keyword/);
assert.match(application, /query\.city/);
assert.match(application, /query\.experienceRequirement/);
assert.match(application, /query\.educationRequirement/);
assert.match(application, /PublicJobSearchQueryDto/);
assert.match(sharedContracts, /publicJobSortOptions = \['latest'\] as const/);
assert.match(sharedContracts, /export type PublicJobSort = \(typeof publicJobSortOptions\)\[number\]/);
assert.match(sharedContracts, /sort\?: PublicJobSort;/);
assert.equal(application.includes('matchesQuery'), false);
assert.match(application, /listPublishedPage\(input\)/);
assert.match(repository, /status: JobStatus\.Published/);
assert.match(repository, /publishedAt: \{ not: null \}/);
assert.match(repository, /city: input\.city/);
assert.match(repository, /experienceRequirement: input\.experienceRequirement/);
assert.match(repository, /educationRequirement: input\.educationRequirement/);
assert.match(repository, /title: \{ contains: input\.keyword, mode: 'insensitive' \}/);
assert.match(repository, /companyName: \{ contains: input\.keyword, mode: 'insensitive' \}/);
assert.match(repository, /orderBy: \[\{ publishedAt: 'desc' \}, \{ id: 'asc' \}\]/);
assert.match(repository, /skip: \(input\.page - 1\) \* input\.pageSize/);
assert.match(repository, /take: input\.pageSize/);
assert.match(repository, /job\.count\(\{ where \}\)/);

const memoryRepository = readFileSync(resolve(import.meta.dirname, '../src/modules/domain/jobs/job-posting.repository.ts'), 'utf8');
assert.match(memoryRepository, /listPublishedPage\(input: PublicJobSearchQueryDto\)/);
assert.match(memoryRepository, /matchesPublicJobSearchQuery/);
assert.match(memoryRepository, /job\.status === JobStatus\.Published/);
assert.match(memoryRepository, /Boolean\(job\.publishedAt\)/);
assert.match(memoryRepository, /return left\.jobId\.localeCompare\(right\.jobId\)/);

const fallback = new JobPostingDomainService(new JobPostingRepository());
assert.deepEqual(fallback.listPublished().filter((job) => job.companyId === '__missing_company__'), []);
console.log('miniapp public job pagination contract passed');
