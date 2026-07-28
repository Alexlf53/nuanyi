import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(root, path), 'utf8');

const adapterSource = readSource('src/adapters/message-adapter.ts');
const storeSource = readSource('src/adapters/notification-store.ts');
const pageSource = readSource('src/subpackages/messages/index.vue');

assert.match(adapterSource, /export type DataSourceState = 'api' \| 'error';/, 'message adapter must expose explicit API and error states');
assert.match(adapterSource, /export function getInitialMessageState\(\)/, 'message page must start from an explicit loading-safe empty state');
assert.doesNotMatch(storeSource, /messages\.fixture|uni\.(?:get|set)StorageSync/, 'message readback must not recover message data from fixtures or local storage');
assert.match(storeSource, /source: 'api' as const,[\s\S]*catch \(error\)[\s\S]*source: 'error' as const,[\s\S]*notice:/, 'message API failure must preserve a notice without local success data');
assert.doesNotMatch(pageSource, /getMessages\(\)/, 'message page must not render local message data before API readback');
assert.match(pageSource, /showLoading\(\)[\s\S]*loadMessagesWithState[\s\S]*result\.source === 'api'[\s\S]*setRuntimeState\('ready'\)[\s\S]*setRuntimeState\('error'\)/, 'message page must map API failure to the formal error state');

console.info('miniapp message source semantics verification passed');
