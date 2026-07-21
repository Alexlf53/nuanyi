import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));

function readSource(path) {
  return readFileSync(join(projectRoot, path), 'utf8');
}

const checkSource = readSource('src/pages/applications/check.vue');
const recordsSource = readSource('src/pages/records/index.vue');
const recordCardSource = readSource('src/components/records/RecordCard.vue');
const recordStatusSectionSource = readSource('src/components/records/RecordStatusSection.vue');
const detailSource = readSource('src/pages/applications/detail.vue');
const applicationInterviewSectionSource = readSource('src/components/applications/ApplicationInterviewSection.vue');
const storeSource = readSource('src/adapters/miniapp-application-record-store.ts');
const mapperSource = readSource('src/adapters/miniapp-application-record-mapper.ts');
const applicationAdapterSource = readSource('src/adapters/application-adapter.ts');
const applicationReadFacadeSource = readSource('src/adapters/application-read-facade.ts');
const applicationCommandFacadeSource = readSource('src/adapters/application-command-facade.ts');
const interviewAdapterSource = readSource('src/adapters/interview-adapter.ts');
const fixtureSource = readSource('src/adapters/fixtures/records.fixture.ts');
const interviewStatusSource = readSource('src/adapters/miniapp-interview-status.ts');
const modelSource = readSource('src/types/models.ts');
const applicationAndInterviewRuntimeSource = [
  checkSource,
  recordsSource,
  recordCardSource,
  recordStatusSectionSource,
  detailSource,
  applicationInterviewSectionSource,
  applicationAdapterSource,
  interviewAdapterSource,
  fixtureSource
].join('\n');

assert.match(checkSource, /if \(created\.value\)[\s\S]*uni\.showToast\(\{ title: ['"]投递成功['"][\s\S]*function openCreatedApplicationDetail\(\)[\s\S]*created\.value\?\.applicationId[\s\S]*uni\.navigateTo/, 'application create success must offer detail navigation only from the API-created application id');
assert.match(recordsSource, /onShow\(async \(\) => \{[\s\S]*recordData\.value = getRecordData\(\)[\s\S]*await refreshRecordData\(\)/, 'records page must refresh application and interview data on show after actions');
assert.match(recordsSource, /同步完成后会更新投递记录和面试 tab/, 'records page must explain refresh scope while loading');
assert.match(recordsSource, /同步完成后会更新投递记录和面试 tab/, 'records page must explain refresh scope while loading');
assert.match(recordsSource, /暂未收到面试安排[\s\S]*会展示面试状态与安排/, 'records page must keep clear Chinese interview empty state');
assert.match(detailSource, /正在同步面试进展[\s\S]*正在读取这次投递关联的面试安排/, 'application detail must keep clear Chinese loading copy');
assert.match(detailSource, /投递详情暂时没有同步成功[\s\S]*请检查网络后重试同步最新投递和面试进展/, 'application detail must keep clear Chinese error copy');
assert.match(detailSource, /refreshApplicationDetail\(apiNotice = ['"]['"]\)[\s\S]*result\.source === ['"]api['"] \? apiNotice : result\.notice[\s\S]*result\.source === ['"]error['"] \? result\.notice/, 'application detail refresh must separate API success notice from API read error copy');
assert.match(mapperSource, /resumeSnapshotCompletion/, 'record mapper must keep resume snapshot completion');
assert.match(storeSource, /upsertApplicationRecordFromApi[\s\S]*apiApplicationRecords\.unshift/, 'record store must add API-created applications through the API store');
assert.match(storeSource, /\.\.\.apiApplicationRecords[\s\S]*\.\.\.apiInterviewRecords/, 'record store must merge API application and interview records without fixture records');
assert.match(mapperSource, /statusText:\s*['"]已投递['"]/, 'created record must use seeker-side submitted status');
assert.match(modelSource, /status:\s*InterviewStatus/, 'application interview model must carry shared-kernel-compatible interview status');
assert.match(interviewStatusSource, /pending_confirmation[\s\S]*accepted[\s\S]*rejected[\s\S]*cancelled[\s\S]*expired[\s\S]*pending_interview[\s\S]*completed[\s\S]*passed[\s\S]*not_passed/, 'interview status helper must cover the shared-kernel nine-state display set');
assert.match(mapperSource, /投递成功，已生成求职者侧投递记录/, 'record mapper must keep candidate-facing submitted timeline copy');
assert.match(mapperSource, /statusText:\s*['"]简历快照已生成['"]/, 'record mapper must keep candidate-facing resume snapshot progress');
assert.match(applicationAdapterSource, /from ['"]\.\/application-command-facade['"]/, 'application adapter must expose command facade through a thin entry seam');
assert.match(applicationAdapterSource, /from ['"]\.\/application-read-facade['"]/, 'application adapter must expose read facade through a thin entry seam');
assert.match(applicationCommandFacadeSource, /export async function createApplication\(jobId: string\)[\s\S]*createMiniappApplication\(\{ jobId \}\)/, 'application create success must only come from the API create result');
assert.match(applicationCommandFacadeSource, /loadApplicationCheckData[\s\S]*loadJobDetail[\s\S]*precheckApplication[\s\S]*precheckMiniappApplication[\s\S]*createApplication[\s\S]*createMiniappApplication/, 'application UOW smoke checklist must keep precheck and create behind the command facade/API seam');
assert.match(applicationReadFacadeSource, /loadApplicationDetailWithState[\s\S]*fetchMiniappInterviewDetail/, 'application read facade must own application detail read chain');
assert.match(applicationReadFacadeSource, /loadApplicationDetailWithState[\s\S]*fetchMiniappApplicationRecordDetail[\s\S]*fetchMiniappInterviewDetail[\s\S]*source:\s*['"]api['"][\s\S]*catch[\s\S]*data:\s*undefined[\s\S]*source:\s*['"]error['"]/, 'application detail must use the API read seam and return an error without cached data when it fails');
assert.match(interviewAdapterSource, /acceptInterviewInvitation[\s\S]*rejectInterviewInvitation/, 'interview adapter must own accept/reject action facade');
assert.match(recordCardSource, /item\.interview\.statusView\.description/, 'records application list must show adapter-mapped interview progress summary');
assert.match(recordCardSource, /interview\.statusView\.label/, 'records interview tab must render adapter-mapped interview status label');
assert.match(recordStatusSectionSource, /StatusBadge[\s\S]*statusText[\s\S]*description[\s\S]*timeLabel[\s\S]*actionHint/, 'record status section must render status title, badge, description, time, and action hint');
assert.match(recordStatusSectionSource, /ApplicationStatusTone/, 'record status section must use the shared status tone type');
assert.match(recordCardSource, /RecordStatusSection[\s\S]*item\.statusText[\s\S]*item\.updatedAt/, 'record cards must render application status through shared status section');
assert.match(recordCardSource, /RecordStatusSection[\s\S]*interview\.statusView\.description/, 'record cards must render interview status through shared status section');
assert.match(applicationInterviewSectionSource, /RecordStatusSection[\s\S]*interview\.statusView\.label/, 'application detail must render adapter-mapped interview status label through shared status section');
assert.match(applicationInterviewSectionSource, /interview\.statusView\.description/, 'application detail must render interview state explanation, not color-only status');
assert.match(applicationInterviewSectionSource, /time-label="`面试时间：\$\{application\.interview\.time\}`"/, 'application detail status section must include interview time in the unified status layout');
assert.match(applicationInterviewSectionSource, /interviewActionHint[\s\S]*提交后会同步最新面试进展[\s\S]*当前状态不需要你确认操作/, 'application detail status section must keep action hint copy centralized');
assert.match(applicationInterviewSectionSource, /application\.interview\.status === ['"]pending_confirmation['"]/, 'application detail actions must be gated by pending confirmation only');
assert.match(applicationInterviewSectionSource, /v-if="application\.interview\.status === ['"]pending_confirmation['"]"[\s\S]*@tap="\$emit\('accept'\)"[\s\S]*@tap="\$emit\('reject'\)"/, 'accept/reject buttons must only render inside pending confirmation block');
assert.match(applicationInterviewSectionSource, /:disabled="Boolean\(actionSubmitting\)"/, 'interview action buttons must disable while submitting');
assert.match(applicationInterviewSectionSource, /当前状态不需要你确认操作/, 'non-pending interview states must show explanatory copy instead of fake action buttons');
assert.match(applicationInterviewSectionSource, /暂未收到面试安排[\s\S]*企业有新反馈后/, 'application detail interview section must keep clear empty state copy');
assert.match(detailSource, /const interview = application\.value\?\.interview[\s\S]*actionSubmitting\.value \|\| interview\?\.status !== ['"]pending_confirmation['"]/, 'application detail must prevent non-pending or duplicate interview actions');
assert.match(detailSource, /detailNotice\.value = result\.source === ['"]api['"][\s\S]*result\.notice/, 'application detail must only show submitted interview feedback copy for API action results');
assert.match(detailSource, /await refreshApplicationDetail\([^)]*已同步最新面试进展/, 'application detail must refresh read data after interview action success');
assert.match(detailSource, /if \(result\.source === ['"]api['"]\)[\s\S]*await refreshApplicationDetail\([^)]+\)[\s\S]*return;[\s\S]*showMockToast\(result\.message\)/, 'interview action error must not reuse the API refresh success notice');
assert.match(detailSource, /submitInterviewAction[\s\S]*result\.source === ['"]api['"][\s\S]*refreshApplicationDetail[\s\S]*showMockToast\(result\.message\)/, 'application detail smoke checklist must keep action success tied to API branch and refresh');
assert.match(fixtureSource, /pending_confirmation/, 'fixtures must cover pending confirmation interview status');
assert.match(fixtureSource, /pending_interview/, 'fixtures must cover pending interview status');
assert.match(fixtureSource, /passed|not_passed/, 'fixtures must cover terminal interview result status');
assert.match(applicationReadFacadeSource, /source:\s*['"]api['"][\s\S]*source:\s*['"]error['"]/, 'application read facade must keep explicit API and error source boundaries');
assert.match(interviewAdapterSource, /source:\s*['"]api['"][\s\S]*source:\s*['"]error['"]/, 'interview adapter must keep explicit API and error source boundaries');
assert.doesNotMatch(`${applicationReadFacadeSource}\n${interviewAdapterSource}`, /source:\s*['"]fallback['"]/, 'application and interview runtime paths must not label cached data as API fallback success');
assert.doesNotMatch(detailSource, /getApplicationDetail\(/, 'application detail page must not render cached details before the API read seam succeeds');
assert.doesNotMatch(`${checkSource}\n${recordsSource}\n${recordCardSource}\n${recordStatusSectionSource}\n${detailSource}\n${applicationInterviewSectionSource}`, /uni\.request/, 'application pages must not call uni.request directly');
assert.doesNotMatch(`${checkSource}\n${recordsSource}\n${recordCardSource}\n${recordStatusSectionSource}\n${detailSource}\n${applicationInterviewSectionSource}`, /\/api\/v1|actions\/accept|actions\/reject|API|DTO/, 'application pages and presentation components must not compose API paths or expose engineering wording directly');
assert.doesNotMatch(`${recordsSource}\n${recordCardSource}`, /面试待确认/, 'records page must not hardcode interview pending-confirmation copy');
assert.doesNotMatch(`${checkSource}\n${recordsSource}\n${recordCardSource}\n${recordStatusSectionSource}\n${detailSource}\n${applicationInterviewSectionSource}\n${storeSource}\n${mapperSource}\n${fixtureSource}\n${interviewStatusSource}`, /pending_assignment|pending_follow|following|待分配|待跟进|跟进中|已完单|客服跟进|线索池主状态/, 'application records must not expose platform lead pool states or service follow-up states');
assert.doesNotMatch(`${recordCardSource}\n${recordStatusSectionSource}\n${detailSource}\n${applicationInterviewSectionSource}\n${fixtureSource}\n${interviewStatusSource}`, /no_show|爽约|已爽约/, 'miniapp interview display must not expose no-show wording');
assert.doesNotMatch(applicationAndInterviewRuntimeSource, /投递模块已完成|面试模块已完成|投递完整模块|面试完整模块|生产闭环|完整闭环/, 'application and interview runtime copy must not claim full module closeout or production loop completion');
assert.doesNotMatch(applicationAndInterviewRuntimeSource, /scopedRead|reviewerScope|reviewerDataScope|availableActions|disabledReason|dataScope/, 'application and interview runtime paths must not consume platform or enterprise scoped RBAC fields');
assert.doesNotMatch(`${checkSource}\n${recordsSource}\n${recordCardSource}\n${recordStatusSectionSource}\n${detailSource}\n${applicationInterviewSectionSource}`, /端内 mock|mock 状态|mock 成功|fallback 成功|兜底成功|模拟成功/, 'application and interview pages/components must not expose mock or fallback wording as user-visible truth');

console.info('miniapp application record source verification passed');
