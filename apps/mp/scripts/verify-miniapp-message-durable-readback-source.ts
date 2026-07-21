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
if (!/fetchMiniappMessagePage[\s\S]*fetchMiniappMessageUnreadCount\(\)/.test(store)) {
  throw new Error('message readback must load list and unread count together');
}
if (!/markMiniappMessageRead[\s\S]*return current \? applyReadState/.test(store)) {
  throw new Error('single read must update the loaded API page without resetting it');
}
if (!/markAllMiniappMessagesRead[\s\S]*return current \? applyReadState/.test(store)) {
  throw new Error('read all must update the loaded API pages without resetting them');
}
if (/loadNotificationCenterWithState\(\)\)\.data/.test(store)) {
  throw new Error('read actions must not reset to a first-page fetch');
}
console.info('miniapp durable message readback source verification passed');
