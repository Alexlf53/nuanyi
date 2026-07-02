import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));

function readSource(path: string) {
  return readFileSync(join(projectRoot, path), 'utf8');
}

const messagesPageSource = readSource('src/pages/messages/index.vue');
const messagePanelSource = readSource('src/components/MessagePanel.vue');
const fixtureSource = readSource('src/adapters/fixtures/messages.fixture.ts');
const modelSource = readSource('src/types/models.ts');
const adapterSource = [
  readSource('src/adapters/mp-adapter.ts'),
  readSource('src/adapters/message-adapter.ts')
].join('\n');

assert.match(modelSource, /interviewStatus\?:\s*InterviewStatus/, 'message model must carry shared-kernel-compatible interview status');
assert.match(modelSource, /interviewStatusView\?:\s*InterviewStatusView/, 'message model must carry adapter-mapped interview status view');
assert.match(fixtureSource, /getInterviewStatusView/, 'message fixtures must derive interview display through adapter helper');
assert.match(fixtureSource, /interviewStatus:\s*['"]pending_confirmation['"]/, 'message fixtures must include pending confirmation interview status');
assert.match(messagesPageSource, /item\.interviewStatusView\.label/, 'messages page must render interview status label from view model');
assert.match(messagePanelSource, /item\.interviewStatusView\.label/, 'message panel must render interview status label from view model');
assert.match(fixtureSource, /focus:\s*['"]interview['"]/, 'interview notification must carry focused detail navigation');
assert.match(messagesPageSource, /点开查看面试安排/, 'messages page must explain interview notification destination');
assert.match(messagePanelSource, /点开查看面试安排/, 'message panel must explain interview notification destination');
assert.doesNotMatch(`${messagesPageSource}\n${messagePanelSource}`, /uni\.request/, 'message UI must not call uni.request directly');
assert.doesNotMatch(`${messagesPageSource}\n${messagePanelSource}\n${fixtureSource}\n${adapterSource}`, /pending_assignment|pending_follow|following|待分配|待跟进|跟进中|已完单/, 'message UI must not expose platform lead pool states');
assert.doesNotMatch(`${messagesPageSource}\n${messagePanelSource}\n${fixtureSource}`, /面试待确认|no_show|爽约|已爽约/, 'interview messages must not expose legacy or no-show wording');

console.info('miniapp interview message source verification passed');
