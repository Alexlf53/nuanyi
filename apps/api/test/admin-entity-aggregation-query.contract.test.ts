import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const serviceSource = readFileSync(resolve(import.meta.dirname, '../src/modules/apps/admin/entities/entity-aggregation.application-service.ts'), 'utf8');
const repositorySource = readFileSync(resolve(import.meta.dirname, '../src/modules/domain/applications/resume-lead.prisma-read-repository.ts'), 'utf8');

assert.equal(serviceSource.includes('pageSize: 1000'), false);
assert.match(serviceSource, /countAdminLeadsByCompany/);
assert.match(serviceSource, /countAdminLeadsByJob/);
assert.match(repositorySource, /applicationLead\.groupBy/);
assert.match(repositorySource, /by: \['companyId'\]/);
assert.match(repositorySource, /by: \['jobId'\]/);

console.log('admin entity aggregation query contract passed');
