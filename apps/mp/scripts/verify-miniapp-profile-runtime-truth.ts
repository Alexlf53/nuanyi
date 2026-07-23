import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(root, path), 'utf8');

const profileAdapter = readSource('src/adapters/profile-adapter.ts');
const overviewAdapter = readSource('src/adapters/me-overview-adapter.ts');
const profilePage = readSource('src/pages/profile/index.vue');
const certificationApi = readSource('src/adapters/miniapp-disability-certification-api.ts');

assert.doesNotMatch(profileAdapter, /mp-fixture|profileOverview|profileCommonActions|profileSettings/, 'profile adapter must not source candidate profile data from fixtures');
assert.match(profileAdapter, /fetchMiniappCurrentResume/, 'profile adapter must read the current resume through the miniapp API client');
assert.match(profileAdapter, /loadDisabilityCertificationView/, 'profile adapter must consume certification state through its facade');
assert.match(profileAdapter, /function mergeCertificationStatus/, 'profile adapter must own certification-to-profile mapping');
assert.match(profileAdapter, /const resume = await fetchMiniappCurrentResume\(\)/, 'profile API failure must reject instead of returning a local profile');
assert.match(profileAdapter, /pendingNotice\.state === ['"]error['"] \? ['"]['"] : certification\.status\.description/, 'profile model must suppress redundant certification error copy while retaining the warning status');
assert.match(profileAdapter, /const profile = await getProfileOverview\(\);[\s\S]*return mergeCertificationStatus\(profile, await loadDisabilityCertificationView\(\)\);/, 'profile and certification reads must resolve together through the profile facade');
assert.doesNotMatch(profileAdapter, /catch\s*\{\s*return profile;/, 'certification read failure must not be swallowed as a successful profile response');
assert.doesNotMatch(certificationApi, /catch\s*\{/, 'certification API failure must reject instead of returning a local success-shaped state');
assert.match(profileAdapter, /loadDisabilityCertificationView\(\)/, 'profile certification read must reuse the same fail-closed API seam');
assert.doesNotMatch(overviewAdapter, /getProfileOverview\(\)/, 'profile overview must not recover from profile fixtures');
assert.match(profilePage, /RuntimeState[\s\S]*profileRuntimeCopy/, 'profile page must expose formal loading or error state when profile API data is unavailable');
assert.match(profilePage, /loadProfileOverviewWithCertificationStatus\(\)/, 'profile page must build the overview from the profile API');
assert.doesNotMatch(profilePage, /loadProfileTodoSummary|todoSummary/, 'profile page must not render removed todo sections');
assert.match(profilePage, /function retryProfileRuntime\(\)[\s\S]*refreshProfileRuntime\(\)/, 'profile error retry must reuse the profile runtime read flow');

console.info('miniapp profile runtime truth verification passed');
