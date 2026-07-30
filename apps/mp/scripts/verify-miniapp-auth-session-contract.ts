import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import type { MiniappSmsLoginResponseDto } from '@nuanyi/shared-kernel';

type MiniappSessionResponseDto = Omit<MiniappSmsLoginResponseDto, 'registration'>;

const authClientSource = readFileSync(
  fileURLToPath(new URL('../src/adapters/miniapp-auth-client.ts', import.meta.url)),
  'utf8',
);
const sessionSource = readFileSync(
  fileURLToPath(new URL('../src/adapters/miniapp-session.ts', import.meta.url)),
  'utf8',
);

assert.doesNotMatch(authClientSource, /MiniappApiResponse|postAuth<unknown>|'success' in response/);
assert.doesNotMatch(sessionSource, /getMustChangePassword|saveMiniappSession\(response: unknown/);

type RequestOptions = {
  url: string;
  success(response: { statusCode: number; data: MiniappSessionResponseDto | MiniappSmsLoginResponseDto }): void;
};

const originalUni = globalThis.uni;
const storage = new Map<string, object>();
const requests: RequestOptions[] = [];
let response: MiniappSessionResponseDto | MiniappSmsLoginResponseDto = {
  token: 'session-token',
  surface: 'miniapp',
  accountId: 'account-1',
  userId: 'user-1',
  mustChangePassword: true,
  roles: [],
  permissions: [],
};

globalThis.uni = {
  request(options: RequestOptions) {
    requests.push(options);
    options.success({ statusCode: 200, data: response });
  },
  getStorageSync(key: string) { return storage.get(key); },
  setStorageSync(key: string, value: object) { storage.set(key, value); },
  removeStorageSync(key: string) { storage.delete(key); },
  showToast() {},
} as typeof uni;

const { loginMiniappByPassword, loginMiniappBySms } = await import('../src/adapters/miniapp-session.ts');

const passwordResult = await loginMiniappByPassword({ mobile: '13800138000', password: 'password' });
assert.equal(passwordResult.token, 'session-token');
assert.equal(passwordResult.mustChangePassword, true);
assert.deepEqual(storage.get('nuanyi-miniapp-session'), {
  userId: 'user-1',
  token: 'session-token',
  mobile: '13800138000',
  header: { Authorization: 'Bearer session-token' },
});

response = { ...response, registration: 'existing' };
const smsResult = await loginMiniappBySms({ mobile: '13800138000', smsCode: '123456' });
assert.equal(smsResult.registration, 'existing');
assert.equal(smsResult.mustChangePassword, true);
assert.match(requests[0]?.url ?? '', /\/miniapp\/auth\/login\/password$/);
assert.match(requests[1]?.url ?? '', /\/miniapp\/auth\/login\/sms$/);

globalThis.uni = originalUni;

console.info('miniapp auth session contract verification passed');
