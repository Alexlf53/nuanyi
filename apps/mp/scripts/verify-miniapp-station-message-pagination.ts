import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(root, path), 'utf8');

const apiSource = readSource('src/adapters/miniapp-message-api.ts');
const storeSource = readSource('src/adapters/notification-store.ts');
const adapterSource = readSource('src/adapters/message-adapter.ts');
const pageSource = readSource('src/pages/messages/index.vue');

assert.match(apiSource, /fetchMiniappMessagePage/, 'message API adapter must expose a paged read seam');
assert.match(apiSource, /cursor\??:|page\??:|nextCursor|nextPage|hasMore/, 'message API adapter must model page or cursor pagination metadata');
assert.match(apiSource, /supported:\s*false/, 'array-only API responses must stop pagination instead of claiming success');
assert.match(storeSource, /fetchMiniappMessagePage[\s\S]*fetchMiniappMessageUnreadCount/, 'message store must keep paged list and unread count as independent reads');
assert.match(storeSource, /pagination:/, 'message store must return pagination metadata to the page');
assert.match(adapterSource, /MessagePagination|loadMessagesWithState\(options/, 'message adapter must expose pagination metadata and query options');
assert.match(pageSource, /onReachBottom|loadMoreMessages/, 'message page must provide a continue-loading boundary');
assert.match(pageSource, /pagination\.supported[\s\S]*分页接口尚未就绪/, 'message page must stop clearly when the API contract lacks pagination metadata');
assert.doesNotMatch(pageSource, /\.slice\(/, 'message page must not locally slice a full message response as pagination');

console.info('miniapp station message pagination source verification passed');
