import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path: string) => readFileSync(join(root, path), 'utf8');
const requestSource = read('src/adapters/mp-request.ts');
const gateSource = read('src/adapters/miniapp-auth-gate.ts');
const sessionSource = read('src/adapters/miniapp-session.ts');

assert.match(requestSource, /response\.statusCode === 401 && options\.auth === 'protected'/);
assert.match(requestSource, /recoverMiniappSessionFrom401\(\)/);
assert.doesNotMatch(requestSource, /statusCode === 403[\s\S]*recoverMiniappSessionFrom401/);
assert.match(gateSource, /clearMiniappSession\(\)[\s\S]*redirectToMiniappLogin/);
assert.match(gateSource, /let redirectingToLogin = false/);
assert.match(gateSource, /rememberMiniappPendingRoute/);
assert.match(gateSource, /normalized\.startsWith\('\/pages\/'\)/);
assert.match(gateSource, /registerMiniappSession401Recovery\(recoverMiniappSessionFrom401\)/);
assert.match(sessionSource, /Authorization: `Bearer \$\{stored\.token\}`/);
assert.doesNotMatch(requestSource, /showRequestError\([^)]*response|response\.errMsg|raw backend/i);

const storage = new Map<string, unknown>([['nuanyi-miniapp-session', { token: 'expired', userId: 'u1' }]]);
const navigation: string[] = [];
let statusCode = 401;
let networkFailure = false;
Object.assign(globalThis, {
  uni: {
    getStorageSync: (key: string) => storage.get(key),
    setStorageSync: (key: string, value: unknown) => storage.set(key, value),
    removeStorageSync: (key: string) => storage.delete(key),
    showToast: () => undefined,
    reLaunch: ({ url }: { url: string }) => navigation.push(url),
    request: (options: { success: (response: { statusCode: number; data: unknown }) => void; fail: () => void }) => networkFailure ? options.fail() : options.success({ statusCode, data: {} }),
  },
  getCurrentPages: () => [{ route: 'pages/records/index' }],
});
const originalSetTimeout = globalThis.setTimeout;
globalThis.setTimeout = ((callback: () => void) => { callback(); return 0 as unknown as ReturnType<typeof setTimeout>; }) as typeof setTimeout;
try {
  await import('../src/adapters/miniapp-auth-gate.ts');
  const { mpRequest } = await import('../src/adapters/mp-request.ts');
  await assert.rejects(mpRequest({ path: '/protected', auth: 'protected', header: { Authorization: 'Bearer expired' } }));
  assert.equal(storage.has('nuanyi-miniapp-session'), false, 'protected 401 must clear the local session');
  assert.deepEqual(navigation, ['/pages/auth/login'], 'protected 401 must relaunch login once');

  statusCode = 403;
  storage.set('nuanyi-miniapp-session', { token: 'valid', userId: 'u1' });
  navigation.length = 0;
  await assert.rejects(mpRequest({ path: '/protected', auth: 'protected', header: { Authorization: 'Bearer valid' } }));
  assert.equal(storage.has('nuanyi-miniapp-session'), true, '403 must not clear the local session');
  assert.deepEqual(navigation, []);

  for (const failureStatus of [500, 503]) {
    statusCode = failureStatus;
    navigation.length = 0;
    await assert.rejects(mpRequest({ path: '/protected', auth: 'protected', header: { Authorization: 'Bearer valid' } }));
    assert.equal(storage.has('nuanyi-miniapp-session'), true, `${failureStatus} must not clear the local session`);
    assert.deepEqual(navigation, []);
  }

  networkFailure = true;
  navigation.length = 0;
  await assert.rejects(mpRequest({ path: '/protected', auth: 'protected', header: { Authorization: 'Bearer valid' } }));
  assert.equal(storage.has('nuanyi-miniapp-session'), true, 'network failure must not clear the local session');
  assert.deepEqual(navigation, []);
  networkFailure = false;

  statusCode = 401;
  navigation.length = 0;
  await assert.rejects(mpRequest({ path: '/public-login', auth: 'anonymous' }));
  assert.equal(storage.has('nuanyi-miniapp-session'), true, 'anonymous 401 must not clear an existing session');
  assert.deepEqual(navigation, []);
} finally {
  globalThis.setTimeout = originalSetTimeout;
}

console.info('miniapp auth session 401 recovery policy verification passed');
