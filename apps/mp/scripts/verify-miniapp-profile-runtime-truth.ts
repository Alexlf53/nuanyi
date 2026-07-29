import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(root, path), 'utf8');

const profileAdapter = readSource('src/adapters/profile-adapter.ts');
const overviewAdapter = readSource('src/adapters/me-overview-adapter.ts');
const profilePage = readSource('src/pages/profile/index.vue');
const accountCard = readSource('src/components/profile/ProfileAccountCard.vue');
const largeMode = readSource('src/components/profile/ProfileLargeModeView.vue');
const resumeCard = readSource('src/components/profile/ProfileResumeCard.vue');
const certificationEntry = readSource('src/components/profile/ProfileCertificationEntry.vue');
const certificationApi = readSource('src/adapters/miniapp-disability-certification-api.ts');

assert.doesNotMatch(profileAdapter, /mp-fixture|profileOverview|profileCommonActions|profileSettings/, 'profile adapter must not source candidate profile data from fixtures');
assert.match(profileAdapter, /fetchMiniappCurrentResume/, 'profile adapter must read the current resume through the miniapp API client');
assert.match(profileAdapter, /disabilityType: resume\.disabilityInfo\.disabilityType/, 'profile overview must preserve the disability type returned by the current resume');
assert.match(profileAdapter, /disabilityLevel: resume\.disabilityInfo\.disabilityLevel/, 'profile overview must preserve the disability level returned by the current resume');
assert.match(profileAdapter, /loadDisabilityCertificationView/, 'profile adapter must consume certification state through its facade');
assert.match(profileAdapter, /function mergeCertificationStatus/, 'profile adapter must own certification-to-profile mapping');
assert.match(profileAdapter, /const resume = await fetchMiniappCurrentResume\(\)/, 'profile API failure must reject instead of returning a local profile');
assert.match(profileAdapter, /pendingNotice\.state === ['"]error['"] \? ['"]['"] : certification\.status\.description/, 'profile model must suppress redundant certification error copy while retaining the warning status');
assert.match(profileAdapter, /const avatarUrl = resume\.avatar[\s\S]*profile: createProfileOverview\(resume\)[\s\S]*certification: loadDisabilityCertificationView\(\)/, 'profile shell must render before avatar and certification reads settle');
assert.doesNotMatch(profileAdapter, /catch\s*\{\s*return profile;/, 'certification read failure must not be swallowed as a successful profile response');
assert.doesNotMatch(certificationApi, /catch\s*\{/, 'certification API failure must reject instead of returning a local success-shaped state');
assert.match(profileAdapter, /loadDisabilityCertificationView\(\)/, 'profile certification read must reuse the same fail-closed API seam');
assert.doesNotMatch(overviewAdapter, /getProfileOverview\(\)/, 'profile overview must not recover from profile fixtures');
assert.match(profilePage, /RuntimeState[\s\S]*profileRuntimeCopy/, 'profile page must expose formal loading or error state when profile API data is unavailable');
assert.match(profilePage, /loadProfileOverviewWithCertificationStatus\(\)/, 'profile page must build the overview from the profile API');
assert.match(profilePage, /certification[\s\S]*mergeCertificationStatus/, 'profile page must apply certification state after rendering the profile shell');
assert.doesNotMatch(profilePage, /loadProfileTodoSummary|todoSummary/, 'profile page must not render removed todo sections');
assert.match(profilePage, /function retryProfileRuntime\(\)[\s\S]*refreshProfileRuntime\(\)/, 'profile error retry must reuse the profile runtime read flow');
assert.match(accountCard, /aria-label="编辑个人信息"[\s\S]*@tap="\$emit\('tap'\)"/, 'profile account card must expose the personal-info edit target');
assert.match(accountCard, /<EntityAvatar[\s\S]*@tap\.stop/, 'avatar tap must not bubble into personal-info navigation');
assert.match(accountCard, /profile\.disabilityType \|\| profile\.disabilityLevel/, 'account card must render registered disability data when the resume API provides it');
assert.match(largeMode, /accountTap: \[\][\s\S]*aria-label="编辑个人信息"[\s\S]*@tap="\$emit\('accountTap'\)"/, 'large mode must keep the same personal-info edit target');
assert.match(largeMode, /profile\.disabilityType \|\| profile\.disabilityLevel/, 'large mode account card must match registered disability data');
assert.match(largeMode, /在线简历完善度/, 'large mode must use the online resume completeness label');
assert.match(resumeCard, /在线简历完善度/, 'normal mode must use the online resume completeness label');
assert.match(profileAdapter, /title: '残障认证'/, 'profile certification title must use the candidate-facing label');
assert.doesNotMatch(certificationEntry, /profile-cert-entry__pending|entry\.pendingCopy/, 'certification entry must not render the redundant pending explanation');

console.info('miniapp profile runtime truth verification passed');
