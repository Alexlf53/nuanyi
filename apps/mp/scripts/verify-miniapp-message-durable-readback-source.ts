import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const read = (path: string) => readFileSync(join(root, path), 'utf8');

const store = read('src/adapters/notification-store.ts');
const api = read('src/adapters/miniapp-message-api.ts');
const adapter = read('src/adapters/message-adapter.ts');

if (/messages\.fixture|uni\.getStorageSync|uni\.setStorageSync|mockTarget/.test(store)) {
  throw new Error('notification store must not use local fixture/storage success data');
}
for (const path of ['MINIAPP_MESSAGES_PATH', 'unread-count', '/read', 'read-all']) {
  if (!api.includes(path)) throw new Error(`message API contract missing: ${path}`);
}
if (!/fetchMiniappMessages\(\)[\s\S]*fetchMiniappMessageUnreadCount\(\)/.test(store)) {
  throw new Error('message readback must load list and unread count together');
}
if (!/markMiniappMessageRead[\s\S]*loadNotificationCenterWithState/.test(store)) {
  throw new Error('single read must refresh durable message readback');
}
if (!/markAllMiniappMessagesRead[\s\S]*loadNotificationCenterWithState/.test(store)) {
  throw new Error('read all must refresh durable message readback');
}
if (!/return \(await loadNotificationCenterWithState\(\)\)\.data;/.test(store)) {
  throw new Error('read actions must return full durable message state including unread count');
}
console.info('miniapp durable message readback source verification passed');
