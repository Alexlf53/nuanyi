import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const domain = readFileSync(resolve(root, 'src/modules/domain/company-onboarding/company-onboarding.domain-service.ts'), 'utf8');
const repository = readFileSync(resolve(root, 'src/modules/domain/company-onboarding/company-onboarding.prisma-repository.ts'), 'utf8');

assert.match(domain, /return this\.repository\.saveReview\(reviewedTask\);/);
assert.match(domain, /return this\.repository\.savePending\(\{/);
assert.match(repository, /override async saveReview[\s\S]*?companyMemberProfile\.upsert/);
assert.match(repository, /override async savePending[\s\S]*?companyMemberProfile\.upsert/);
assert.match(repository, /update: \{\}/);
assert.equal(repository.includes('companyMemberTierChangeLog'), false);
console.log('company member default tier entry contract passed');
