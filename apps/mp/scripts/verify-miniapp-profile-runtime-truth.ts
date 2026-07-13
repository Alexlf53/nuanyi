import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(root, path), 'utf8');

const profileAdapter = readSource('src/adapters/profile-adapter.ts');
const overviewAdapter = readSource('src/adapters/me-overview-adapter.ts');
const profilePage = readSource('src/pages/profile/index.vue');

assert.doesNotMatch(profileAdapter, /mp-fixture|profileOverview|profileCommonActions|profileSettings/, 'profile adapter must not source candidate profile data from fixtures');
assert.doesNotMatch(overviewAdapter, /getProfileOverview\(\)/, 'profile overview must not recover from profile fixtures');
assert.match(profilePage, /RuntimeState[\s\S]*profileRuntimeCopy/, 'profile page must expose formal loading or error state when profile API data is unavailable');
assert.match(profilePage, /loadProfileOverviewWithCertificationStatus[\s\S]*loadProfileTodoSummary/, 'profile page must only build the overview after profile API data is available');
assert.match(profilePage, /function retryProfileRuntime\(\)[\s\S]*refreshProfileRuntime\(\)/, 'profile error retry must reuse the profile runtime read flow');

console.info('miniapp profile runtime truth verification passed');
