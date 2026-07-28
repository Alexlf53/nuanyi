import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(root, path), 'utf8');

const apiSource = readSource('src/adapters/miniapp-message-api.ts');
const storeSource = readSource('src/adapters/notification-store.ts');
const adapterSource = readSource('src/adapters/message-adapter.ts');
const pageSource = readSource('src/subpackages/messages/index.vue');

assert.match(apiSource, /fetchMiniappMessagePage/, 'message API adapter must expose a paged read seam');
assert.match(apiSource, /page\??:|pageSize\??:|totalItems|totalPages|hasMore/, 'message API adapter must model formal page pagination metadata');
assert.doesNotMatch(apiSource, /cursor|nextCursor|nextPage|supported/, 'message API adapter must not retain legacy pagination compatibility');
assert.match(storeSource, /fetchMiniappMessagePage[\s\S]*fetchMiniappMessageUnreadCount/, 'message store must keep paged list and unread count as independent reads');
assert.match(storeSource, /pagination:/, 'message store must return pagination metadata to the page');
assert.match(adapterSource, /MessagePagination|loadMessagesWithState\(options/, 'message adapter must expose pagination metadata and query options');
assert.match(pageSource, /onReachBottom|loadMoreMessages/, 'message page must provide a continue-loading boundary');
assert.match(pageSource, /pagination\.hasMore[\s\S]*page: messageData\.value\.pagination\.page \+ 1/, 'message page must continue only from the formal server pagination metadata');
assert.doesNotMatch(pageSource, /\.slice\(/, 'message page must not locally slice a full message response as pagination');

console.info('miniapp station message pagination source verification passed');
