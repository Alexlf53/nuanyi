import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const controller = readFileSync(
  new URL('../src/modules/apps/enterprise/candidates/candidate.controller.ts', import.meta.url),
  'utf8',
);
const service = readFileSync(
  new URL('../src/modules/apps/enterprise/candidates/candidate-by-job.application-service.ts', import.meta.url),
  'utf8',
);

assert.match(controller, /@Get\('by-job\/:candidateId'\)[\s\S]*candidateByJobService\.getDetail/);
assert.match(service, /findCandidateByPublishedJobMatch/);
assert.match(service, /updatedAt: item\.updatedAt/);
assert.doesNotMatch(service, /getEnterpriseCandidateRead/);

console.log('enterprise candidate by-job detail source guard passed');
