import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const read = (path: string) => readFileSync(join(root, path), 'utf8');

const api = read('src/adapters/miniapp-message-api.ts');
const store = read('src/adapters/notification-store.ts');
const adapter = read('src/adapters/message-adapter.ts');
const page = read('src/subpackages/messages/index.vue');

assert.match(api, /MiniappStationMessagePageDto[\s\S]*page:\s*query\.page \?\? 1[\s\S]*pageSize:\s*query\.pageSize \?\? 20/, 'message API must request the formal page/pageSize contract');
assert.match(api, /totalItems[\s\S]*totalPages[\s\S]*hasMore/, 'message API must require all formal pagination fields');
assert.doesNotMatch(api, /cursor|nextCursor|nextPage|supported|limit/, 'message API must not retain cursor or compatibility pagination fields');
assert.doesNotMatch(api, /if \(Array\.isArray\(input\)\)\s*\{\s*return/, 'message API must reject array responses instead of treating them as a successful page');

assert.match(store, /source: 'api' as const[\s\S]*catch \(error\)[\s\S]*source: 'error' as const/, 'message store must distinguish API success from API failure');
assert.doesNotMatch(store, /source:\s*'fallback'|items:\s*options\.appendItems|supported:\s*false/, 'message store must not publish fallback data as a successful list');
assert.match(adapter, /export type DataSourceState = 'api' \| 'error';/, 'message adapter must expose API and error as the only read states');

assert.match(page, /result\.source === 'api'[\s\S]*messageData\.value = result\.data[\s\S]*else[\s\S]*setRuntimeState\('error'\)/, 'message page must only replace data after a formal API page succeeds');
assert.match(page, /page: messageData\.value\.pagination\.page \+ 1[\s\S]*appendItems: messageData\.value\.items/, 'load more must request the next server page and append only after API success');
assert.match(page, /重试加载更多消息[\s\S]*@tap="loadMoreMessages"/, 'message page must keep a formal retry action for pagination failure');

console.info('miniapp message pagination truth verification passed');
