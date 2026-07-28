import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(root, path), 'utf8');
const jobFlowSource = readSource('src/adapters/fixtures/job-flow.fixture.ts');
const accountCardSource = readSource('src/components/profile/ProfileAccountCard.vue');
const profileAdapterSource = readSource('src/adapters/profile-adapter.ts');
const certificationPageSource = readSource('src/subpackages/certification/disability.vue');

assert.doesNotMatch(jobFlowSource, /实名认证|real-name/, 'application preparation must not expose a real-name verification item');
assert.doesNotMatch(accountCardSource, /realNameAuthStatus/, 'profile account card must not display a real-name verification badge');
assert.match(profileAdapterSource, /disabilityCertificationEntry/, 'disability certification entry must remain available');
assert.match(certificationPageSource, /残疾人认证/, 'disability certification page must remain available');

console.info('miniapp real-name verification defer verification passed');
