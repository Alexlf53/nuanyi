import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));

function readSource(path: string) {
  return readFileSync(join(projectRoot, path), 'utf8');
}

const jobAdapterSource = readSource('src/adapters/job-adapter.ts');
const jobFlowFixtureSource = readSource('src/adapters/fixtures/job-flow.fixture.ts');
const jobListPageSource = readSource('src/pages/jobs/index.vue');
const jobListSectionSource = readSource('src/components/jobs/JobListSection.vue');
const jobHomeFiltersSource = readSource('src/components/jobs/JobHomeFilters.vue');
const disabilityCertificationPageSource = readSource('src/pages/certification/disability.vue');
const profileFixtureSource = readSource('src/adapters/fixtures/profile.fixture.ts');
const profilePageSource = readSource('src/pages/profile/index.vue');
const navigationSource = readSource('src/adapters/mp-navigation.ts');

assert.match(
  jobFlowFixtureSource,
  /empty:\s*\{[\s\S]*title:\s*['"]暂无匹配职位['"][\s\S]*description:\s*['"]当前筛选条件下没有已发布职位，请调整筛选或稍后再试。['"][\s\S]*actionText:\s*['"]调整筛选['"]/,
  'demo empty state must be safe Chinese copy when the published job list is empty',
);
assert.doesNotMatch(
  jobFlowFixtureSource,
  /empty:[\s\S]{0,240}(undefined|null|raw backend|statusCode|token|session|mock 职位|fallback 职位|真实职位已接入|可投递成功)/i,
  'demo empty state must not expose raw values, sessions, or fake published-job success copy',
);
assert.match(
  jobAdapterSource,
  /const emptyJobItems: JobSummary\[\] = \[\][\s\S]*getJobHomeData\(\): JobHomeViewModel \{[\s\S]*return createJobHomeData\(emptyJobItems\)/,
  'job home initial state must start from an empty list instead of local demo jobs',
);
assert.doesNotMatch(
  jobAdapterSource,
  /catch\s*\{[^}]*getJobHomeData\s*\(|catch\s*\{[^}]*createJobHomeData\(\s*emptyJobItems\s*\)/s,
  'job API failures must not be converted into normal empty state or local fallback jobs',
);
assert.match(
  jobListSectionSource,
  /<RuntimeState v-if="runtimeCopy"[\s\S]*<template v-else>[\s\S]*<JobCard v-for="job in jobs"/,
  'job list must render RuntimeState for empty/error states before rendering job cards',
);
assert.match(
  jobListPageSource,
  /catch\s*\{[\s\S]*refreshFeedbackState\.value = ['"]idle['"][\s\S]*setRuntimeState\(['"]error['"]\)/,
  'refresh failure must enter error runtime state instead of silently showing an empty list',
);
assert.match(
  jobListPageSource,
  /catch\s*\{[\s\S]*loadMoreFailed\.value = true[\s\S]*showMockToast\(['"]更多职位加载失败，请稍后重试['"]\)/,
  'load-more failure must keep existing jobs and expose safe retry feedback',
);
assert.match(
  jobListPageSource,
  /jobListRequestVersion[\s\S]*requestVersion !== jobListRequestVersion\.value[\s\S]*return/,
  'refresh and load-more responses must keep request-version stale response protection',
);
assert.doesNotMatch(
  `${jobListPageSource}\n${jobListSectionSource}`,
  /raw backend|statusCode|token|session|fallback 职位|mock 职位|兜底职位|模拟职位|真实职位已接入|可投递成功/i,
  'job list empty/error surfaces must not expose raw backend details or fake job success copy',
);

assert.doesNotMatch(
  jobListPageSource,
  /jobExpectations|求职期望|管理求职期望|openExpectations|@open-expectations|:expectations=/,
  'jobs tab must not expose job expectation tabs or entry points',
);
assert.doesNotMatch(
  jobHomeFiltersSource,
  /openExpectations|管理求职期望|求职期望|expectation-scroll|getExpectationAriaLabel|v-for="\([\w,\s]+\) in expectations"/,
  'job home filters must not drive job display from job expectation tabs',
);
assert.match(
  profileFixtureSource,
  /id:\s*['"]expectations['"][\s\S]*label:\s*['"]求职期望['"][\s\S]*target:\s*\{\s*type:\s*['"]jobExpectations['"]\s*\}/,
  'profile/my common actions must keep the job expectation entry',
);
assert.match(
  profilePageSource,
  /ProfileActionGrid[\s\S]*commonActions[\s\S]*runMockNavigation\(item\.target\)/,
  'profile/my page must keep common action navigation through the facade',
);
assert.match(
  navigationSource,
  /case ['"]jobExpectations['"]:[\s\S]*url:\s*['"]\/pages\/jobs\/expectations['"]/,
  'job expectation entry must remain reachable from profile/my through the navigation facade',
);

assert.match(
  disabilityCertificationPageSource,
  /<text class="disability-cert-page__title">残疾人认证<\/text>[\s\S]*<StatusBadge[\s\S]*残疾证上传[\s\S]*残疾证正面[\s\S]*残疾证反面[\s\S]*残疾人姓名[\s\S]*证件号[\s\S]*primary-text="提交审核"/,
  'disability certification page must keep the simplified demo form structure',
);
assert.doesNotMatch(
  disabilityCertificationPageSource,
  /账号资质|认证进度|暂不能提交认证资料|后续能力|待上传材料|CertificationProgressPanel|CertificationCapabilityGaps|SafeMaterialPreview|RuntimeState/,
  'disability certification page must not restore removed progress, future-capability, pending-material, or account-qualification cards',
);
assert.match(
  disabilityCertificationPageSource,
  /uni\.chooseImage\(\{[\s\S]*sourceType:\s*\[['"]album['"], ['"]camera['"]\][\s\S]*uni\.previewImage/,
  'disability certification page must only support local certificate image selection and preview in this demo package',
);
assert.doesNotMatch(
  disabilityCertificationPageSource,
  /uni\.uploadFile|uni\.request|\/api\/v1|提交成功|认证成功|生产上传成功|uploadToken|signedUrl|objectKey|bucket|internalPath|auditLog|diagnostics/i,
  'disability certification page must not wire real upload/submission, fake success, or provider internals',
);

console.info('miniapp demo empty-state source verification passed');
