import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const files = [
  '../src/modules/apps/admin/workbench/workbench.application-service.ts',
  '../src/modules/apps/enterprise/workbench/workbench.application-service.ts',
  '../src/modules/domain/applications/resume-lead.prisma-read-repository.ts',
].map((file) => readFileSync(resolve(import.meta.dirname, file), 'utf8'));

assert.equal(files.some((source) => source.includes('pageSize: 1000')), false);
assert.match(files[0], /countAdminLeadStatuses/);
assert.match(files[0], /countAdminInterviewStatuses/);
assert.match(files[1], /countEnterpriseApplicationStatuses/);
assert.match(files[1], /countEnterpriseInterviewStatuses/);
assert.match(files[2], /groupBy/);

console.log('workbench summary aggregation contract passed');
