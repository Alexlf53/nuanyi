import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const service = readFileSync(resolve(import.meta.dirname, '../src/modules/apps/enterprise/applications/application.application-service.ts'), 'utf8');
const contracts = readFileSync(resolve(import.meta.dirname, '../src/modules/domain/applications/resume-lead.contracts.ts'), 'utf8');

assert.match(contracts, /export interface ResumeLeadApplicationPort/);
assert.match(service, /private readonly domainService: ResumeLeadApplicationPort/);
assert.match(service, /ResumeLeadPrismaReadRepositoryPort/);

console.log('resume lead boundary contract passed');
