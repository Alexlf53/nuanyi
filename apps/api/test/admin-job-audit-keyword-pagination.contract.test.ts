import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { JobPostingDomainService } from '../src/modules/domain/jobs/job-posting.domain-service';
import { JobPostingRepository } from '../src/modules/domain/jobs/job-posting.repository';

const controller = readFileSync(resolve(import.meta.dirname, '../src/modules/apps/admin/jobs/job-posting.controller.ts'), 'utf8');
const service = readFileSync(resolve(import.meta.dirname, '../src/modules/apps/admin/jobs/job-posting.application-service.ts'), 'utf8');
const prisma = readFileSync(resolve(import.meta.dirname, '../src/modules/domain/jobs/job-posting.prisma-repository.ts'), 'utf8');

assert.match(controller, /keyword\?: string/);
assert.match(service, /query\.keyword/);
assert.match(prisma, /title: \{ contains: keyword/);
assert.match(prisma, /companyName: \{ contains: keyword/);
assert.match(prisma, /skip: \(input\.page - 1\) \* input\.pageSize/);
assert.match(prisma, /take: input\.pageSize/);
assert.match(prisma, /jobAuditTask\.count\(\{ where \}\)/);

const domain = new JobPostingDomainService(new JobPostingRepository());
assert.equal(domain.listAuditTasks({ keyword: '__missing_keyword__' }).items.length, 0);
console.log('admin job audit keyword pagination contract passed');
