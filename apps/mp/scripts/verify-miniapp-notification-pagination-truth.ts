import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(root, path), 'utf8');

const store = readSource('src/adapters/notification-store.ts');
const adapter = readSource('src/adapters/message-adapter.ts');
const page = readSource('src/pages/messages/index.vue');

assert.match(store, /function applyReadState[\s\S]*items\.map[\s\S]*unread: false/, 'message store must update read state within the loaded items');
assert.match(store, /markNotificationRead\(messageId: string, current\?:/, 'single read must accept the current loaded message window');
assert.match(store, /markAllNotificationsRead\(current\?:/, 'read all must accept the current loaded message window');
assert.match(store, /markNotificationRead[\s\S]*if \(current\) \{[\s\S]*return applyReadState\(current,[\s\S]*\}[\s\S]*return \(await loadNotificationCenterWithState\(\)\)\.data/, 'single read must update a supplied loaded window before the legacy first-page refresh path');
assert.match(store, /markAllNotificationsRead[\s\S]*if \(current\) \{[\s\S]*return applyReadState\(current,[\s\S]*\}[\s\S]*return \(await loadNotificationCenterWithState\(\)\)\.data/, 'read all must update a supplied loaded window before the legacy first-page refresh path');
assert.match(adapter, /readMessage\(messageId: string, current\?:/, 'message adapter must forward the loaded window for a single read');
assert.match(adapter, /readAllMessages\(current\?:/, 'message adapter must forward the loaded window for read all');
assert.match(page, /readMessage\(item\.id, messageData\.value\)/, 'message page must preserve loaded pages when marking one message read');
assert.match(page, /readAllMessages\(messageData\.value\)/, 'message page must preserve loaded pages when marking all messages read');

console.info('miniapp notification pagination truth verification passed');
