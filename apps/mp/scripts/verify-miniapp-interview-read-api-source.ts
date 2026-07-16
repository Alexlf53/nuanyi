import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));

function readSource(path: string) {
  return readFileSync(join(projectRoot, path), 'utf8');
}

const interviewApiSource = readSource('src/adapters/miniapp-interview-api.ts');
const interviewMapperSource = readSource('src/adapters/miniapp-interview-mapper.ts');
const adapterSource = [
  readSource('src/adapters/mp-adapter.ts'),
  readSource('src/adapters/application-adapter.ts'),
  readSource('src/adapters/application-read-facade.ts')
].join('\n');
const recordStoreSource = readSource('src/adapters/miniapp-application-record-store.ts');
const messagesSource = readSource('src/adapters/fixtures/messages.fixture.ts');
const recordsPageSource = readSource('src/pages/records/index.vue');
const recordViewSource = readSource('src/pages/records/record-view.ts');
const detailPageSource = readSource('src/pages/applications/detail.vue');
const interviewSectionSource = readSource('src/components/applications/ApplicationInterviewSection.vue');
const messagesPageSource = readSource('src/pages/messages/index.vue');
const messagePanelSource = readSource('src/components/MessagePanel.vue');

assert.match(interviewApiSource, /\/api\/v1\/miniapp\/interviews/, 'interview adapter must call miniapp interviews list API');
assert.match(interviewApiSource, /\/api\/v1\/miniapp\/interviews\/\$\{encodeURIComponent\(interviewId\)\}/, 'interview adapter must call miniapp interview detail API');
assert.match(interviewApiSource, /fetchMiniappInterviews/, 'interview adapter must expose list fetcher');
assert.match(interviewApiSource, /fetchMiniappInterviewDetail/, 'interview adapter must expose detail fetcher');
assert.match(interviewMapperSource, /getInterviewStatusView/, 'interview mapper must reuse nine-state status view helper');
assert.match(interviewMapperSource, /statusHistory/, 'interview mapper must preserve status history for seeker-side detail');
assert.match(recordStoreSource, /mergeInterviewRecordsFromApi/, 'record store must merge API interview read data into record scenes');
assert.match(recordStoreSource, /existingRecord[\s\S]*mergeApplicationRecordWithInterview\(existingRecord, interview\)[\s\S]*createApplicationRecordFromInterview\(interview\)/, 'reinvite read path must create or merge API interview records from the candidate interview list');
assert.match(adapterSource, /loadRecordData/, 'mp adapter must expose async record loader');
assert.match(adapterSource, /loadMessages/, 'mp adapter must expose async message loader');
assert.match(adapterSource, /loadApplicationDetailWithState/, 'mp adapter must expose detail loader with user-facing source state');
assert.match(adapterSource, /fetchMiniappInterviews/, 'mp adapter must consume interview read list API');
assert.match(interviewMapperSource, /createApplicationRecordFromInterview[\s\S]*interviewId: interview\.interviewId[\s\S]*status: interview\.status[\s\S]*statusView: interview\.statusView/, 'reinvite read path must display new pending confirmation interviews through the safe interview view model');
assert.match(messagesSource, /createInterviewMessageFromApi/, 'message adapter must be able to derive interview messages from read data');
assert.match(messagesSource, /focus:\s*['"]interview['"]/, 'interview messages must navigate to focused interview detail');
assert.match(recordsPageSource, /openDetail\(item\.id,\s*['"]interview['"]\)/, 'interview records must navigate to focused interview detail');
assert.match(recordViewSource, /focus\s*===\s*['"]interview['"]/, 'record view helper must compose focused interview detail url');
assert.match(detailPageSource, /focusInterview/, 'application detail must support focused interview entry from messages');
assert.match(interviewSectionSource, /application\.interview\.status === ['"]pending_confirmation['"]/, 'reinvited pending confirmation interviews must reuse the existing candidate response boundary');
assert.match(detailPageSource, /正在同步面试进展|面试详情暂时没有同步成功/, 'application detail must show interview loading and fallback copy');
assert.match(recordsPageSource, /暂未收到面试安排|正在同步面试进展/, 'records page must show interview empty/loading copy');
assert.match(messagesPageSource, /正在同步面试通知|正在重新加载面试通知/, 'messages page must show message loading copy without engineering wording');
assert.doesNotMatch(messagesPageSource, /真实消息 API 尚未接入|端内 mock|mock 状态/, 'messages page must not expose engineering or mock wording');
assert.doesNotMatch(`${recordsPageSource}\n${recordViewSource}\n${detailPageSource}\n${interviewSectionSource}\n${messagesPageSource}\n${messagePanelSource}`, /uni\.request/, 'pages/components must not call uni.request directly');
assert.doesNotMatch(`${interviewApiSource}\n${interviewMapperSource}\n${adapterSource}\n${recordStoreSource}\n${messagesSource}`, /leadStatus|pending_assignment|pending_follow|following|待分配|待跟进|跟进中|已完单/, 'miniapp interview read path must not expose platform lead pool states');
assert.doesNotMatch(`${interviewMapperSource}\n${messagesSource}\n${recordsPageSource}\n${recordViewSource}\n${detailPageSource}\n${interviewSectionSource}\n${messagesPageSource}\n${messagePanelSource}`, /no_show|爽约|已爽约/, 'miniapp interview read display must not expose no-show wording');
assert.doesNotMatch(`${interviewMapperSource}\n${adapterSource}\n${recordStoreSource}\n${recordsPageSource}\n${recordViewSource}\n${detailPageSource}\n${interviewSectionSource}`, /scopedRead|reviewerScope|reviewerDataScope|availableActions|disabledReason|dataScope/, 'reinvite read path must not consume platform or enterprise scoped RBAC fields');
assert.doesNotMatch(`${recordsPageSource}\n${recordViewSource}\n${detailPageSource}\n${interviewSectionSource}\n${messagesPageSource}\n${messagePanelSource}`, /再次邀约(?:[\s\S]{0,24})(?:生产闭环|全量闭环|完整闭环)|reinvite(?:[\s\S]{0,24})(?:production|closed)/i, 'reinvite read copy must not claim full interview production closeout');

console.info('miniapp interview read api source verification passed');
