const apiBaseUrl = (process.env.ADMIN_RUNTIME_API_BASE_URL ?? 'http://127.0.0.1:3001').replace(/\/$/u, '');
const adminPhone = process.env.ADMIN_RUNTIME_ADMIN_PHONE?.trim();
const adminPassword = process.env.ADMIN_RUNTIME_ADMIN_PASSWORD;

if (!adminPhone || !adminPassword) {
  throw new Error('ADMIN_RUNTIME_ADMIN_PHONE and ADMIN_RUNTIME_ADMIN_PASSWORD are required; no credential is guessed.');
}

const realFetch = globalThis.fetch;
const storage = new Map<string, string>();
const redirects: string[] = [];
const windowStub = {
  localStorage: {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
    removeItem: (key: string) => storage.delete(key),
  },
  location: {
    pathname: '/dashboard',
    search: '',
    assign: (url: string) => redirects.push(url),
  },
};

Object.assign(globalThis, { window: windowStub });

async function apiRequest(path: string, init?: RequestInit) {
  return realFetch(`${apiBaseUrl}${path}`, init);
}

async function login() {
  const response = await apiRequest('/api/v1/admin/auth/login/password', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ credential: adminPhone, password: adminPassword }),
  });
  const session = await response.json() as { token?: string; accountId?: string; roles?: string[]; permissions?: string[] };
  if (response.status !== 201 || typeof session.token !== 'string') {
    throw new Error(`real admin login failed: HTTP ${response.status}`);
  }
  return session;
}

const session = await login();
const { requestAdminJson, saveAdminSession } = await import('../../src/features/platform-pages/shared/admin-api-client');
const createError = (message: string, status: number) => Object.assign(new Error(message), { status });
const rolesPath = '/api/v1/admin/settings/roles';

saveAdminSession(session as Parameters<typeof saveAdminSession>[0]);
globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
  const url = typeof input === 'string' && input.startsWith('/') ? `${apiBaseUrl}${input}` : input;
  return realFetch(url, init);
}) as typeof fetch;

const firstRead = await requestAdminJson(rolesPath, { requireAdminBearer: true, createError });
if (!firstRead) {
  throw new Error('real admin protected read returned no data');
}

const refreshWindow = {
  ...windowStub,
  localStorage: windowStub.localStorage,
  location: { ...windowStub.location, assign: windowStub.location.assign },
};
Object.assign(globalThis, { window: refreshWindow });
const refreshedRead = await requestAdminJson(rolesPath, { requireAdminBearer: true, createError });
if (!refreshedRead) {
  throw new Error('localStorage session did not survive refresh-equivalent window recreation');
}

const real401 = await apiRequest(rolesPath);
if (real401.status !== 401) {
  throw new Error(`real API unauthenticated response must be 401: HTTP ${real401.status}`);
}

saveAdminSession(session as Parameters<typeof saveAdminSession>[0]);
globalThis.fetch = (async () => real401.clone()) as typeof fetch;
await Promise.allSettled([
  requestAdminJson(rolesPath, { requireAdminBearer: true, createError }),
  requestAdminJson(rolesPath, { requireAdminBearer: true, createError }),
]);
if (storage.has('nuanyi.admin.session') || redirects.length !== 1 || !redirects[0].startsWith('/login?reason=session-expired')) {
  throw new Error(`401 recovery matrix failed: storage=${storage.has('nuanyi.admin.session')} redirects=${redirects.length}`);
}

async function assertSessionPreserved(response: Response, label: string) {
  saveAdminSession(session as Parameters<typeof saveAdminSession>[0]);
  const before = storage.get('nuanyi.admin.session');
  globalThis.fetch = (async () => response.clone()) as typeof fetch;
  await requestAdminJson(rolesPath, { requireAdminBearer: true, createError }).then(
    () => { throw new Error(`${label} fixture unexpectedly succeeded`); },
    () => undefined,
  );
  if (storage.get('nuanyi.admin.session') !== before || redirects.length !== 1) {
    throw new Error(`${label} must preserve session and avoid navigation`);
  }
}

await assertSessionPreserved(new Response(JSON.stringify({ message: '无操作权限' }), { status: 403 }), '403');
await assertSessionPreserved(new Response('temporary upstream failure', { status: 503 }), '503');

saveAdminSession(session as Parameters<typeof saveAdminSession>[0]);
const beforeNetwork = storage.get('nuanyi.admin.session');
globalThis.fetch = (async () => { throw new TypeError('network unavailable'); }) as typeof fetch;
await requestAdminJson(rolesPath, { requireAdminBearer: true, createError }).then(
  () => { throw new Error('network fixture unexpectedly succeeded'); },
  () => undefined,
);
if (storage.get('nuanyi.admin.session') !== beforeNetwork || redirects.length !== 1) {
  throw new Error('network failure must preserve session and avoid navigation');
}

console.log('admin auth session runtime matrix passed: real login, refresh storage recovery, real 401 single redirect, 403/503/network preservation');
