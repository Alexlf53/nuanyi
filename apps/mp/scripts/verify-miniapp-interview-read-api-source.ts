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
const adapterSource = readSource('src/adapters/mp-adapter.ts');
const recordStoreSource = readSource('src/adapters/miniapp-application-record-store.ts');
const messagesSource = readSource('src/adapters/fixtures/messages.fixture.ts');
const recordsPageSource = readSource('src/pages/records/index.vue');
const detailPageSource = readSource('src/pages/applications/detail.vue');
const messagesPageSource = readSource('src/pages/messages/index.vue');
const messagePanelSource = readSource('src/components/MessagePanel.vue');

assert.match(interviewApiSource, /\/api\/v1\/miniapp\/interviews/, 'interview adapter must call miniapp interviews list API');
assert.match(interviewApiSource, /\/api\/v1\/miniapp\/interviews\/\$\{encodeURIComponent\(interviewId\)\}/, 'interview adapter must call miniapp interview detail API');
assert.match(interviewApiSource, /fetchMiniappInterviews/, 'interview adapter must expose list fetcher');
assert.match(interviewApiSource, /fetchMiniappInterviewDetail/, 'interview adapter must expose detail fetcher');
assert.match(interviewMapperSource, /getInterviewStatusView/, 'interview mapper must reuse nine-state status view helper');
assert.match(interviewMapperSource, /statusHistory/, 'interview mapper must preserve status history for seeker-side detail');
assert.match(recordStoreSource, /mergeInterviewRecordsFromApi/, 'record store must merge API interview read data into record scenes');
assert.match(adapterSource, /loadRecordData/, 'mp adapter must expose async record loader');
assert.match(adapterSource, /loadMessages/, 'mp adapter must expose async message loader');
assert.match(adapterSource, /fetchMiniappInterviews/, 'mp adapter must consume interview read list API');
assert.match(messagesSource, /createInterviewMessageFromApi/, 'message adapter must be able to derive interview messages from read data');
assert.doesNotMatch(`${recordsPageSource}\n${detailPageSource}\n${messagesPageSource}\n${messagePanelSource}`, /uni\.request/, 'pages/components must not call uni.request directly');
assert.doesNotMatch(`${interviewApiSource}\n${interviewMapperSource}\n${adapterSource}\n${recordStoreSource}\n${messagesSource}`, /leadStatus|pending_assignment|pending_follow|following|待分配|待跟进|跟进中|已完单/, 'miniapp interview read path must not expose platform lead pool states');
assert.doesNotMatch(`${interviewMapperSource}\n${messagesSource}\n${recordsPageSource}\n${detailPageSource}\n${messagesPageSource}\n${messagePanelSource}`, /no_show|爽约|已爽约/, 'miniapp interview read display must not expose no-show wording');

console.info('miniapp interview read api source verification passed');
