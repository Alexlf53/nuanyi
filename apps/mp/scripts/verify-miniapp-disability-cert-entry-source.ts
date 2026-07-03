import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));

function readSource(path: string) {
  return readFileSync(join(projectRoot, path), 'utf8');
}

const profilePageSource = readSource('src/pages/profile/index.vue');
const profileCertificationEntrySource = readSource('src/components/profile/ProfileCertificationEntry.vue');
const disabilityCertificationPageSource = readSource('src/pages/certification/disability.vue');
const resumePageSource = readSource('src/pages/resume/index.vue');
const applicationCheckSource = readSource('src/pages/applications/check.vue');
const pagesJsonSource = readSource('src/pages.json');
const navigationSource = readSource('src/adapters/mp-navigation.ts');
const disabilityCertificationAdapterSource = readSource('src/adapters/disability-certification-adapter.ts');
const disabilityCertificationFixtureSource = readSource('src/adapters/fixtures/disability-certification.fixture.ts');
const profileFixtureSource = readSource('src/adapters/fixtures/profile.fixture.ts');
const jobFlowFixtureSource = readSource('src/adapters/fixtures/job-flow.fixture.ts');
const messageFixtureSource = readSource('src/adapters/fixtures/messages.fixture.ts');
const resumeMapperSource = readSource('src/adapters/miniapp-resume-mapper.ts');
const resumeApiSource = readSource('src/adapters/miniapp-resume-api.ts');
const mpAdapterSource = readSource('src/adapters/mp-adapter.ts');

const displaySources = [
  profilePageSource,
  profileCertificationEntrySource,
  resumePageSource,
  applicationCheckSource,
  disabilityCertificationPageSource,
  profileFixtureSource,
  jobFlowFixtureSource,
  messageFixtureSource
].join('\n');
const adapterSources = [
  resumeMapperSource,
  resumeApiSource,
  mpAdapterSource,
  navigationSource,
  disabilityCertificationAdapterSource,
  disabilityCertificationFixtureSource
].join('\n');

assert.match(profileFixtureSource, /残疾人认证待接入/, 'profile must keep disability certification as API-pending entry copy');
assert.match(profileFixtureSource, /用于后续投递前置校验和平台材料核验/, 'profile entry must explain candidate-side certification value');
assert.match(profileFixtureSource, /type: ['"]disabilityCertification['"]/, 'profile entry must navigate to the shared pending certification page');
assert.match(jobFlowFixtureSource, /材料与审核状态待平台接口支持/, 'application precheck fixture must not imply real certification status');
assert.match(jobFlowFixtureSource, /type: ['"]disabilityCertification['"]/, 'application precheck fixture must reuse the pending certification page');
assert.match(messageFixtureSource, /暂不展示审核进度/, 'message fixture must explain that certification progress is not connected yet');
assert.match(messageFixtureSource, /type: ['"]disabilityCertification['"]/, 'message fixture must reuse the pending certification page');
assert.match(pagesJsonSource, /pages\/certification\/disability/, 'miniapp must register the pending disability certification page');
assert.match(navigationSource, /case ['"]disabilityCertification['"][\s\S]*pages\/certification\/disability/, 'navigation facade must own disability certification route mapping');
assert.match(disabilityCertificationAdapterSource, /getDisabilityCertificationPendingView/, 'disability certification adapter must expose pending view model');
assert.match(disabilityCertificationFixtureSource, /认证资料提交和审核能力待平台接口接入/, 'pending fixture must clearly explain API contract boundary');
assert.match(disabilityCertificationFixtureSource, /证件号[\s\S]*残疾类别[\s\S]*残疾等级[\s\S]*证件照片\/材料/, 'pending fixture must list future material categories without enabling upload');
assert.match(disabilityCertificationFixtureSource, /认证状态枚举[\s\S]*当前认证详情 DTO[\s\S]*材料上传\/访问字段/, 'pending fixture must list API/shared-kernel gaps');
assert.match(disabilityCertificationPageSource, /getDisabilityCertificationPendingView/, 'pending page must consume adapter view model');
assert.match(disabilityCertificationPageSource, /待平台接口接入/, 'pending page must expose API-pending status copy');
assert.match(disabilityCertificationPageSource, /后续资料清单/, 'pending page must render material checklist heading');
assert.match(disabilityCertificationFixtureSource, /不会提交材料、不会生成审核进度/, 'pending fixture must explicitly avoid fake submission or progress');
assert.match(disabilityCertificationPageSource, /showPendingToast/, 'pending page action must only show a safe pending toast');
assert.match(profilePageSource, /<ProfileCertificationEntry/, 'profile page must render disability certification entry component');
assert.match(profilePageSource, /:entry="profile\.disabilityCertificationEntry"/, 'profile page must pass certification entry view model');
assert.match(profilePageSource, /:status-text="profile\.disabilityAuthStatus"/, 'profile page must pass certification pending status text');
assert.match(profileCertificationEntrySource, /entry\.description/, 'profile certification component must render certification explanation');
assert.match(profileCertificationEntrySource, /entry\.pendingCopy/, 'profile certification component must render API-pending certification copy');
assert.match(profileCertificationEntrySource, /aria-label="`\$\{entry\.title\}，\$\{entry\.pendingCopy\}`"/, 'profile entry must expose readable status text for assistive tech');
assert.match(profileCertificationEntrySource, /tone="warning"/, 'profile certification placeholder must not use success tone');
assert.match(resumeMapperSource, /认证状态待同步/, 'resume mapper must keep unknown certification status as pending sync copy');
assert.doesNotMatch(displaySources, /uni\.request/, 'disability certification entry surfaces must not call uni.request directly');
assert.doesNotMatch(displaySources, /审核通过|审核驳回|待平台审核通过|正在平台审核|残疾证待审核/, 'miniapp must not expose invented disability certification review states before API contract');
assert.doesNotMatch(displaySources, /上传成功|材料上传成功|提交成功|认证成功|已认证/, 'miniapp must not fake disability certification success before API contract');
assert.doesNotMatch(mpAdapterSource, /fetchMiniappDisability|saveMiniappDisability|uploadMiniappDisability|disabilityCertificationApi|certificateFileUrl|materialFileUrl/, 'mp-adapter facade must not grow real disability certification API logic');
assert.doesNotMatch(`${displaySources}\n${adapterSources}`, /\/api\/v1\/miniapp\/[^'"]*(disability|certification|certificate|auth)/i, 'miniapp must not compose disability certification API paths before contract');
assert.doesNotMatch(`${displaySources}\n${adapterSources}`, /https?:\/\/|oss-|materialFileUrl|certificateFileUrl|identityProofFileUrl/, 'miniapp must not hardcode certification material URLs');
assert.doesNotMatch(displaySources, /处理人|分配状态|审核工单|internalReview|reviewAssignee/, 'miniapp must not expose platform internal review workflow fields');

console.info('miniapp disability certification entry source verification passed');
