import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));

function readSource(path: string) {
  return readFileSync(join(projectRoot, path), 'utf8');
}

function collectStringLiterals(source: string) {
  const literals: string[] = [];
  const stringPattern = /(['"`])((?:\\.|(?!\1)[\s\S])*?)\1/g;
  let match: RegExpExecArray | null;

  while ((match = stringPattern.exec(source)) !== null) {
    literals.push(match[2]);
  }

  return literals;
}

function stripVueScriptBlocks(source: string) {
  return source.replace(/<script[\s\S]*?<\/script>/g, '');
}

function stripVueTemplateBlocks(source: string) {
  return source.replace(/<template[\s\S]*?<\/template>/g, '');
}

function stripVueStyleBlocks(source: string) {
  return source.replace(/<style[\s\S]*?<\/style>/g, '');
}

function collectVueTextNodes(source: string) {
  if (!source.includes('<template')) {
    return [];
  }

  return stripVueStyleBlocks(stripVueScriptBlocks(source))
    .match(/>([^<]+)</g)
    ?.map((value) => value.slice(1, -1).trim())
    .filter(Boolean) ?? [];
}

function isVisibleRuntimeLiteral(value: string) {
  const trimmed = value.trim();

  if (!trimmed) {
    return false;
  }

  if (!/[\u4e00-\u9fa5]/.test(trimmed)) {
    return false;
  }

  if (/^(?:@\/|\.{1,2}\/|\/|#|\.|[a-z]+:)/i.test(trimmed)) {
    return false;
  }

  if (/^@[\w-]+\/[\w-]+/.test(trimmed)) {
    return false;
  }

  if (/^[a-z][a-z0-9_-]*$/i.test(trimmed) && !/[A-Z]{2,}|mock|fallback|adapter|session|sessionKey|openId|unionId|loginCode|authCode|jsCode|objectKey|storageRef|signedUrl|shared-kernel|diagnostics|runtimeEnforced|productionReady|permissionCode|scope|scopedRead|reviewerScope|reviewerDataScope|dataScope|availableActions|disabledReason|gapMatrix/.test(trimmed)) {
    return false;
  }

  return /[\u4e00-\u9fa5]|RBAC|session|sessionKey|openId|unionId|loginCode|authCode|jsCode|adapter|objectKey|storageRef|signedUrl|shared-kernel|mock|fallback|diagnostics|runtimeEnforced|productionReady|permissionCode|scope|scopedRead|reviewerScope|reviewerDataScope|dataScope|availableActions|disabledReason|gapMatrix/i.test(trimmed);
}

function collectVisibleRuntimeText(source: string) {
  const scriptAndPlainSource = stripVueStyleBlocks(stripVueTemplateBlocks(source));

  return [
    ...collectVueTextNodes(source),
    ...collectStringLiterals(scriptAndPlainSource).filter(isVisibleRuntimeLiteral)
  ].join('\n');
}

function collectSourceFiles(dir: string): string[] {
  const absoluteDir = join(projectRoot, dir);

  if (!existsSync(absoluteDir)) {
    return [];
  }

  return readdirSync(absoluteDir, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = `${dir}/${entry.name}`;

    if (entry.isDirectory()) {
      return collectSourceFiles(entryPath);
    }

    return /\.(vue|ts)$/.test(entry.name) ? [entryPath] : [];
  });
}

const pageComponentSource = collectSourceFiles('src/pages')
  .concat(collectSourceFiles('src/components'))
  .map((path) => readSource(path))
  .join('\n');

const runtimeStateSource = readSource('src/components/RuntimeState.vue');
const runtimeMockPanelSource = readSource('src/components/RuntimeMockPanel.vue');
const profilePageSource = readSource('src/pages/profile/index.vue');
const profileLargeModeSource = readSource('src/components/profile/ProfileLargeModeView.vue');
const profileActionGridSource = readSource('src/components/profile/ProfileActionGrid.vue');
const profileAccountCardSource = readSource('src/components/profile/ProfileAccountCard.vue');
const profileCertificationEntrySource = readSource('src/components/profile/ProfileCertificationEntry.vue');
const profileAdapterSource = readSource('src/adapters/profile-adapter.ts');
const disabilityCertificationPageSource = readSource('src/pages/certification/disability.vue');
const certificationCapabilityGapsSource = readSource('src/components/certification/CertificationCapabilityGaps.vue');
const safeMaterialPreviewSource = readSource('src/components/certification/SafeMaterialPreview.vue');
const recordsPageSource = readSource('src/pages/records/index.vue');
const recordNoticeSource = readSource('src/components/records/RecordNotice.vue');
const recordCardSource = readSource('src/components/records/RecordCard.vue');
const jobDetailSource = readSource('src/pages/jobs/detail.vue');
const jobAdapterSource = readSource('src/adapters/job-adapter.ts');
const jobExpectationPageSource = readSource('src/pages/jobs/expectations.vue');
const jobExpectationAdapterSource = readSource('src/adapters/job-expectation-adapter.ts');
const resumePageSource = readSource('src/pages/resume/index.vue');
const messagesPageSource = readSource('src/pages/messages/index.vue');
const messageAdapterSource = readSource('src/adapters/message-adapter.ts');
const applicationDetailSource = readSource('src/pages/applications/detail.vue');
const applicationInterviewSectionSource = readSource('src/components/applications/ApplicationInterviewSection.vue');
const jobListPageSource = readSource('src/pages/jobs/index.vue');
const jobHomeFiltersSource = readSource('src/components/jobs/JobHomeFilters.vue');
const jobListSectionSource = readSource('src/components/jobs/JobListSection.vue');
const applicationCheckSource = readSource('src/pages/applications/check.vue');
const navigationSource = readSource('src/adapters/mp-navigation.ts');
const applicationAdapterSource = readSource('src/adapters/application-adapter.ts');
const disabilityCertificationMapperSource = readSource('src/adapters/miniapp-disability-certification-mapper.ts');
const profileFixtureSource = readSource('src/adapters/fixtures/profile.fixture.ts');
const recordsFixtureSource = readSource('src/adapters/fixtures/records.fixture.ts');
const messagesFixtureSource = readSource('src/adapters/fixtures/messages.fixture.ts');
const jobFlowFixtureSource = readSource('src/adapters/fixtures/job-flow.fixture.ts');
const userFacingRuntimeCopySource = [
  pageComponentSource,
  profileFixtureSource,
  recordsFixtureSource,
  messagesFixtureSource,
  jobFlowFixtureSource,
  messageAdapterSource,
  applicationAdapterSource,
  disabilityCertificationMapperSource
].join('\n');
const userFacingRuntimeVisibleText = [
  pageComponentSource,
  profileFixtureSource,
  recordsFixtureSource,
  messagesFixtureSource,
  jobFlowFixtureSource,
  messageAdapterSource,
  applicationAdapterSource,
  disabilityCertificationMapperSource
].map(collectVisibleRuntimeText).join('\n');

assert.match(runtimeStateSource, /copy\.title[\s\S]*copy\.description/, 'runtime state must render title and description text');
assert.match(runtimeStateSource, /copy\.state === ['"]empty['"]/, 'runtime state must expose empty state branch');
assert.match(runtimeStateSource, /runtime-state--error/, 'runtime state must expose error state styling branch');
assert.match(runtimeStateSource, /copy\.actionText[\s\S]*emit\(['"]action['"]\)/, 'runtime state must keep a reusable action button seam');
assert.match(runtimeMockPanelSource, /空态[\s\S]*错误/, 'runtime mock panel must keep Chinese empty/error state labels');

assert.match(profilePageSource, /useLargeText/, 'profile page must keep large text mode state');
assert.match(profilePageSource, /<ProfileAccountCard[\s\S]*<ProfileCertificationEntry[\s\S]*<ProfileSettingsList/, 'profile normal mode must keep account, certification entry, and settings readable order');
assert.match(profileLargeModeSource, /大字模式/, 'profile large mode component must render large text setting copy');
assert.match(profileLargeModeSource, /ProfileActionGrid[\s\S]*常用功能/, 'profile large mode must keep common actions in a grid');
assert.doesNotMatch(profileLargeModeSource, /面试通知|今日待办|投递记录/, 'profile large mode must not render removed redundant sections');
assert.match(profileLargeModeSource, /ProfileCertificationEntry/, 'profile large mode must keep certification entry visible');
assert.match(profileLargeModeSource, /profile-large-mode__shortcut[\s\S]*min-height:\s*192rpx/, 'profile large mode shortcuts must keep large touch targets');
assert.match(profileLargeModeSource, /profile-large-mode__row[\s\S]*min-height:\s*100rpx/, 'profile large mode rows must keep readable touch height');
assert.match(profileAccountCardSource, /profile-account-card__badges[\s\S]*flex-wrap:\s*wrap/, 'profile account badges must wrap instead of squeezing certification text');
assert.match(profileAccountCardSource, /profile\.realNameAuthStatusTone[\s\S]*profile\.disabilityAuthStatusTone/, 'profile account badge tones must come from the profile view model instead of page-local hardcoded status rules');
assert.match(profileLargeModeSource, /profile\.disabilityAuthStatusTone/, 'profile large mode must consume certification badge tone from the profile view model');
assert.doesNotMatch(profileAccountCardSource, /tone="warning"/, 'profile account card must not hardcode certification badge tones');
assert.doesNotMatch(profileLargeModeSource, /tone="warning"/, 'profile large mode must not hardcode certification badge tone');
assert.match(profileCertificationEntrySource, /aria-label/, 'profile certification entry must keep readable aria label');
assert.doesNotMatch(profileCertificationEntrySource, /entry\.description/, 'profile certification entry must not render redundant description copy');
assert.match(profileCertificationEntrySource, /entry\.pendingCopy[\s\S]*entry\.actionText/, 'profile certification entry must keep pending and action copy');
assert.match(profileCertificationEntrySource, /entry\.statusTone \?\? ['"]warning['"]/, 'profile certification entry must keep a readable status tone fallback');
assert.match(profileFixtureSource, /realNameAuthStatusTone:\s*['"]warning['"][\s\S]*disabilityAuthStatusTone:\s*['"]warning['"]/, 'profile fixture must keep certification badge tones inside the adapter-backed view model');
assert.match(profileFixtureSource, /附件简历暂不可用[\s\S]*type: ['"]jobExpectations['"][\s\S]*住址管理/, 'profile fixture must route job expectations through the navigation facade and keep unavailable copy user-facing');
assert.match(profileFixtureSource, /id:\s*['"]expectations['"][\s\S]*label:\s*['"]求职期望['"][\s\S]*target:\s*\{\s*type:\s*['"]jobExpectations['"]\s*\}/, 'profile/my common actions must keep the only visible job expectation entry');
assert.match(profilePageSource, /ProfileActionGrid[\s\S]*commonActions[\s\S]*runMockNavigation\(item\.target\)/, 'profile/my page must route common actions, including job expectations, through the navigation facade');
assert.match(profileActionGridSource, /item\.id === ['"]expectations['"][\s\S]*profile-action-grid__target-ring[\s\S]*item\.label/, 'profile/my action grid must keep a visible job expectation affordance');
assert.match(profileActionGridSource, /profile-action-grid__icon--expectations/, 'profile/my action grid must keep the expectation affordance styling hook');
assert.match(navigationSource, /case ['"]jobExpectations['"]:[\s\S]*uni\.navigateTo\(\{\s*url:\s*['"]\/pages\/jobs\/expectations['"]\s*\}\)/, 'job expectation navigation must stay behind the navigation facade');
assert.doesNotMatch(jobListPageSource, /jobExpectations|求职期望|管理求职期望|openExpectations|@open-expectations|:expectations=/, 'jobs tab must not render or route to job expectations');
assert.match(profileAdapterSource, /disabilityAuthStatusTone:\s*certificationTone[\s\S]*statusTone:\s*certificationTone/, 'profile adapter must own disability certification status tone mapping for profile display surfaces');
assert.match(profileAdapterSource, /pendingNotice\.state === ['"]error['"] \? ['"]['"] : certification\.status\.description/, 'profile certification entry must suppress redundant error copy while retaining the warning status');
assert.match(profileAdapterSource, /actionText: certification\.status\.key === ['"]not_submitted['"] \? ['"]去认证['"] : ['"]查看认证['"]/, 'profile certification entry must keep the same current-status action rule as the certification page');

assert.match(recordsPageSource, /暂未收到面试安排/, 'records page must keep interview empty state title');
assert.match(recordsPageSource, /会展示面试状态与安排/, 'records page must explain seeker-facing interview status');
assert.match(recordNoticeSource, /lines/, 'record notice component must render caller-provided explanatory lines');
assert.match(recordCardSource, /statusView\.description/, 'record cards must render status text beyond badge color');

assert.match(jobDetailSource, /RuntimeState v-if="loading" :copy="loadingStateCopy"[\s\S]*RuntimeState v-else-if="runtimeCopy" :copy="runtimeCopy" @action="handleRuntimeAction"/, 'job detail must use shared RuntimeState for loading and adapter-provided unavailable or error states');
assert.match(jobExpectationPageSource, /createJobExpectationEditorViewModel[\s\S]*cloneJobExpectationFormFields[\s\S]*viewModel\.saveAction\.disabled[\s\S]*showUnavailableToast/, 'job expectation page must consume the adapter view model and avoid local save success state');
assert.match(jobExpectationPageSource, /field\.label[\s\S]*field\.required[\s\S]*field\.placeholder/, 'job expectation page must render documented field labels from the adapter view model');
assert.match(jobExpectationAdapterSource, /工作城市[\s\S]*期望职位[\s\S]*其他感兴趣城市[\s\S]*薪资要求[\s\S]*期望行业/, 'job expectation adapter must provide the documented MVP fields');
assert.match(jobExpectationAdapterSource, /离职-随时到岗[\s\S]*在职-月内到岗[\s\S]*在职-考虑机会[\s\S]*在职-暂不考虑/, 'job expectation adapter must expose documented job seeking status copy');
assert.match(jobExpectationAdapterSource, /至少 1 条[\s\S]*已达 3 条上限[\s\S]*必填项[\s\S]*面议边界/, 'job expectation adapter must keep min, max, required, and negotiable boundaries in the view model');
assert.match(jobExpectationAdapterSource, /其他感兴趣城市[\s\S]*多个城市用顿号分隔[\s\S]*就业支持与无障碍偏好需等待统一字段来源[\s\S]*到岗时间沿用求职状态展示/, 'job expectation adapter must explain multi-city, support preference, accessibility preference, and arrival-time gaps without inventing cross-end dictionaries');
assert.match(jobExpectationAdapterSource, /保存能力正在接入，当前不会改动账号资料/, 'job expectation adapter must keep unavailable save copy from faking persistence success');
assert.match(jobExpectationPageSource, /viewModel\.addAction[\s\S]*item\.editAction[\s\S]*item\.deleteAction[\s\S]*viewModel\.salaryMode[\s\S]*viewModel\.boundaryRules/, 'job expectation page must render add, edit, delete, salary mode, and boundary rule seams from the adapter');
assert.match(jobDetailSource, /正在加载职位信息，请稍候。/, 'job detail loading copy must be user-facing instead of engineering-facing');
assert.match(jobAdapterSource, /jobDetailUnavailableRuntimeCopy[\s\S]*职位信息暂不可用[\s\S]*当前网络暂时不可用/, 'job detail adapter must keep Chinese unavailable state explanation');
assert.match(jobAdapterSource, /createJobDetailErrorRuntimeCopy[\s\S]*职位详情加载失败[\s\S]*actionText:\s*['"]重试['"]/, 'job detail adapter must keep retryable Chinese error copy');
assert.doesNotMatch(jobDetailSource, /job-detail__empty/, 'job detail must not reintroduce page-local empty state layout');
assert.match(resumePageSource, /RuntimeState[\s\S]*loadingStateCopy[\s\S]*unavailableStateCopy/, 'resume center must use shared RuntimeState for loading and unavailable states');
assert.match(resumePageSource, /简历暂不可用[\s\S]*当前网络或账号状态无法读取简历/, 'resume page must keep Chinese unavailable state explanation without session engineering wording');
assert.doesNotMatch(resumePageSource, /resume-page__empty(?!-line)/, 'resume center must not reintroduce page-local top-level empty state layout');
assert.match(messagesPageSource, /正在同步面试通知/, 'messages page must keep Chinese loading copy');
assert.match(messageAdapterSource, /消息暂时加载失败/, 'message adapter must keep user-facing message sync fallback copy');
assert.match(applicationDetailSource, /面试详情暂时没有同步成功/, 'application detail must keep error fallback copy');
assert.match(applicationInterviewSectionSource, /暂未收到面试安排[\s\S]*企业有新反馈后/, 'application interview section must keep clear empty state copy');
assert.match(applicationDetailSource, /正在同步面试进展[\s\S]*正在读取这次投递关联的面试安排/, 'application detail must keep readable interview loading copy');
assert.match(applicationInterviewSectionSource, /当前状态不需要你确认操作/, 'non-pending interview states must keep readable explanatory copy');
assert.match(disabilityCertificationPageSource, /ny-large-text[\s\S]*残疾证上传[\s\S]*残疾证正面[\s\S]*残疾证反面[\s\S]*残疾人姓名[\s\S]*证件号[\s\S]*提交审核/, 'certification page must keep a readable large-text-friendly certification form');
assert.doesNotMatch(disabilityCertificationPageSource, /账号资质|认证进度|暂不能提交认证资料|后续能力|待上传材料|SafeMaterialPreview|CertificationCapabilityGaps/, 'certification page must not render removed pending/progress/future capability cards');
assert.match(safeMaterialPreviewSource, /待上传材料|title/, 'safe material preview must keep a user-facing pending material section title');
assert.match(certificationCapabilityGapsSource, /后续能力[\s\S]*privacyHint/, 'certification capability component must keep user-facing pending capability copy');
assert.match(jobHomeFiltersSource, /aria-label="搜索职位、公司或关键词"[\s\S]*搜索职位功能稍后开放[\s\S]*job-home-filters__search-readiness[\s\S]*稍后开放/, 'job filters must keep an accessible full-width search bar with user-facing pending copy');
assert.match(jobHomeFiltersSource, /城市切换稍后开放，当前职位列表不会改变[\s\S]*筛选稍后开放，当前职位列表不会改变/, 'job filters must retain user-facing pending copy for city and filter actions without implying filters already took effect');
assert.doesNotMatch(jobHomeFiltersSource, /openExpectations|管理求职期望|求职期望/, 'job filters must not expose job expectation management outside the profile/my entry');
assert.doesNotMatch(jobHomeFiltersSource, /expectation-scroll|getExpectationAriaLabel|v-for="\(item, index\) in expectations"/, 'job filters must not render job list display tabs from job expectation state');
assert.match(jobListSectionSource, /RuntimeState[\s\S]*正在加载更多职位[\s\S]*更多职位加载失败，请稍后重试[\s\S]*aria-label="重试加载更多职位"[\s\S]*重试加载更多/, 'job list section must render runtime state plus accessible load-more feedback and retry copy');
assert.match(jobListSectionSource, /padding:\s*var\(--jobs-list-top-gap\)\s*var\(--ny-page-padding-x\)\s*0[\s\S]*padding:\s*12rpx 24rpx 0/, 'job list section top spacing must stay dense in both normal and large-text modes');
assert.match(jobListPageSource, /jobs-page__refresh-feedback[\s\S]*职位已更新[\s\S]*height:\s*92rpx/, 'job list page must keep the pull-down refresh feedback slot and updated copy visible without regressing spacing');
assert.match(applicationCheckSource, /正在读取投递前置结果[\s\S]*完整度和缺失项以平台同步结果为准/, 'application check page must keep user-facing precheck copy');
assert.match(applicationCheckSource, /资料准备[\s\S]*data\.items[\s\S]*application-check__item-action/, 'application check page must keep the preparation section and action affordance');
assert.match(applicationCheckSource, /application-check__item-action[\s\S]*min-height:\s*72rpx[\s\S]*white-space:\s*normal/, 'application check preparation actions must keep readable touch height and wrapping');
assert.match(applicationCheckSource, /ny-large-text\.application-check \.application-check__item-action[\s\S]*min-height:\s*84rpx/, 'application check preparation actions must keep large-text touch height');
assert.match(applicationCheckSource, /application-check__item-status,[\s\S]*application-check__item-title[\s\S]*overflow-wrap:\s*anywhere[\s\S]*word-break:\s*break-word/, 'application check preparation labels must wrap in normal and large-text modes');

assert.doesNotMatch(pageComponentSource, /uni\.request|\/api\/v1/, 'pages and components must not request or compose real API paths directly');
assert.doesNotMatch(
  userFacingRuntimeCopySource,
  /请求职位 API|无法访问职位 API|待 API 接入|API 完整接入|API 参数|待文件 API 接入|待地图\/API 接入|待消息 API 接入|API 服务状态|API 返回|真实消息 API 尚未接入|职位 API 暂未返回|端内 mock|mock 状态|object key|签名或平台内部备注|待平台接口支持|平台接口支持|接口契约|当前认证详情 DTO|错误码/,
  'user-facing miniapp runtime copy must not expose engineering API wording',
);
assert.doesNotMatch(
  userFacingRuntimeVisibleText,
  /权限码|RBAC|session|sessionKey|openId|unionId|loginCode|authCode|jsCode|header|token|userId|permissionCode|role|statusCode|raw backend|error stack|diagnostics|runtimeEnforced|productionReady|scope|scopedRead|reviewerScope|reviewerDataScope|dataScope|availableActions|disabledReason|gapMatrix|adapter|objectKey|storageRef|signedUrl|后台|审核人|内部字段|端内 mock|mock 状态|fallback|shared-kernel|API 契约|接口契约/i,
  'user-facing miniapp visible copy must not expose login, permission, RBAC runtime gap, storage, adapter, contract, mock, or fallback wording',
);
assert.doesNotMatch(pageComponentSource, /pending_assignment|pending_follow|following|待分配|待跟进|跟进中|已完单/, 'miniapp UI must not expose platform lead pool states');
assert.doesNotMatch(pageComponentSource, /no_show|爽约|已爽约/, 'miniapp UI must not expose no-show wording');
assert.doesNotMatch(
  pageComponentSource,
  /审核通过|审核驳回|上传成功|认证成功|残疾人已认证|残疾证已认证/,
  'miniapp UI must not fake disability certification review or success states',
);

console.info('miniapp accessibility and empty-state source verification passed');
