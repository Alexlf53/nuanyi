import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const controller = readFileSync(
  new URL('../src/modules/apps/enterprise/candidates/candidate.controller.ts', import.meta.url),
  'utf8',
);
const service = readFileSync(
  new URL('../src/modules/apps/enterprise/candidates/candidate-shortlist.application-service.ts', import.meta.url),
  'utf8',
);
const repository = readFileSync(
  new URL('../src/modules/apps/enterprise/candidates/candidate-shortlist.repository.ts', import.meta.url),
  'utf8',
);
const jobSearchRepository = readFileSync(
  new URL('../src/modules/apps/enterprise/candidates/candidate-job-search.repository.ts', import.meta.url),
  'utf8',
);
const schema = readFileSync(
  new URL('../../../prisma/schema.prisma', import.meta.url),
  'utf8',
);
const sharedContracts = readFileSync(
  new URL('../../../packages/shared-kernel/src/contracts/index.ts', import.meta.url),
  'utf8',
);

assert.match(controller, /@Post\('by-job\/:candidateId\/shortlist'\)[\s\S]*@RequireRoutePermission\('enterprise\.resumes\.shortlist'\)/);
assert.match(controller, /@Get\('by-job\/:candidateId\/shortlist'\)[\s\S]*candidateShortlistService\.get/);
assert.match(service, /findCandidateByPublishedJobMatch/);
assert.match(service, /AUDIT_LOG_WRITER/);
assert.match(repository, /enterpriseTalentShortlist\.create/);
assert.match(jobSearchRepository, /FROM enterprise_talent_shortlists ets/);
assert.match(jobSearchRepository, /ets\."companyId" = \$\{input\.companyId\}/);
assert.doesNotMatch(jobSearchRepository, /EnterpriseCandidateShortlistRepository/);
assert.match(schema, /model EnterpriseTalentShortlist[\s\S]*@@unique\(\[companyId, candidateId\]\)/);
assert.match(sharedContracts, /interface EnterpriseCandidateByJobShortlistWriteResponseDto/);

console.log('enterprise candidate shortlist source guard passed');
