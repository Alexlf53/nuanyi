import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(root, path), 'utf8');

const adapterSource = readSource('src/adapters/message-adapter.ts');
const storeSource = readSource('src/adapters/notification-store.ts');
const pageSource = readSource('src/pages/messages/index.vue');

assert.match(adapterSource, /export type DataSourceState = 'api';/, 'message adapter must expose API as its only data source');
assert.match(adapterSource, /export function getInitialMessageState\(\)/, 'message page must start from an explicit loading-safe empty state');
assert.doesNotMatch(storeSource, /messages\.fixture|uni\.(?:get|set)StorageSync/, 'message readback must not recover message data from fixtures or local storage');
assert.match(storeSource, /source: 'api' as const,[\s\S]*notice:/, 'message API failure must preserve a notice instead of local success data');
assert.doesNotMatch(pageSource, /getMessages\(\)/, 'message page must not render local message data before API readback');
assert.match(pageSource, /showLoading\(\)[\s\S]*loadMessagesWithState(?:\([^)]*\))?[\s\S]*setRuntimeState\(result\.notice \? 'error' : 'ready'\)/, 'message page must map API failure to the formal error state');

console.info('miniapp message source semantics verification passed');
