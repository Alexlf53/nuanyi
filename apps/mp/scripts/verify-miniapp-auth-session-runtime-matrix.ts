import assert from 'node:assert/strict';
import { createServer, type Server } from 'node:http';
import { requireRunningApi } from './miniapp-verification-preflight';

const apiBaseUrl = process.env.NUNYI_MP_RUNTIME_MATRIX_API_BASE_URL?.trim() || 'http://127.0.0.1:3001';
const mobile = process.env.NUNYI_MP_RUNTIME_MATRIX_PHONE?.trim();
const password = process.env.NUNYI_MP_RUNTIME_MATRIX_PASSWORD;

if (!mobile || !password) {
  throw new Error('验证环境未准备：需要 NUNYI_MP_RUNTIME_MATRIX_PHONE 和 NUNYI_MP_RUNTIME_MATRIX_PASSWORD，禁止使用内置账号或密码。');
}

const storage = new Map<string, unknown>();
const navigation: string[] = [];
const toasts: string[] = [];

function readStoredResponse(response: Response) {
  return response.text().then((body) => {
    if (!body) return undefined;
    try {
      return JSON.parse(body) as unknown;
    } catch {
      return body;
    }
  });
}

function installRealApiUniTransport() {
  Object.assign(globalThis, {
    uni: {
      getStorageSync: (key: string) => storage.get(key),
      setStorageSync: (key: string, value: unknown) => storage.set(key, value),
      removeStorageSync: (key: string) => storage.delete(key),
      showToast: ({ title }: { title: string }) => toasts.push(title),
      reLaunch: ({ url }: { url: string }) => navigation.push(url),
      request: (options: {
        url: string;
        method: string;
        data?: unknown;
        header?: Record<string, string>;
        success: (response: { statusCode: number; data: unknown }) => void;
        fail: () => void;
      }) => {
        void fetch(options.url, {
          method: options.method,
          headers: { 'content-type': 'application/json', ...options.header },
          body: options.data === undefined ? undefined : JSON.stringify(options.data),
        }).then(async (response) => {
          options.success({ statusCode: response.status, data: await readStoredResponse(response) });
        }).catch(() => options.fail());
      },
    },
    getCurrentPages: () => [{ route: 'pages/records/index' }],
  });
}

async function startFailureServer(statusCode: number): Promise<{ server: Server; url: string }> {
  const server = createServer((_request, response) => {
    response.statusCode = statusCode;
    response.end(JSON.stringify({ error: { message: 'controlled transport failure' } }));
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const address = server.address();
  assert.ok(address && typeof address === 'object');
  return { server, url: `http://127.0.0.1:${address.port}/failure` };
}

async function main() {
  await requireRunningApi(apiBaseUrl, '小程序认证会话 runtime matrix', { requirePrismaDiagnostics: true });
  installRealApiUniTransport();

  const { mpRequest } = await import('../src/adapters/mp-request');
  const authGate = await import('../src/adapters/miniapp-auth-gate');
  const session = await import('../src/adapters/miniapp-session');

  try {
    const loggedIn = await session.loginMiniappByPassword({ mobile, password });
    assert.ok(loggedIn.token, 'real API password login must return a Bearer token');
    assert.equal(session.hasMiniappSession(), true);
    assert.equal(session.readMiniappSessionSubject(), loggedIn.userId);

    const refreshedContext = session.getMiniappSessionContext();
    assert.equal(refreshedContext.token, loggedIn.token, 'page refresh must restore the persisted Bearer session');
    assert.equal(refreshedContext.header.Authorization, `Bearer ${loggedIn.token}`);

    const protectedResponse = await mpRequest({
      path: '/api/v1/miniapp/resume/current',
      auth: 'protected',
      header: refreshedContext.header,
      errorTitle: '简历加载失败',
    });
    assert.ok(protectedResponse, 'real protected request must consume the API response');

    storage.set('nuanyi-miniapp-session', { token: 'expired-runtime-matrix', userId: loggedIn.userId, mobile });
    navigation.length = 0;
    toasts.length = 0;
    authGate.resetMiniappLoginRedirectState();
    await assert.rejects(mpRequest({
      path: '/api/v1/miniapp/resume/current',
      auth: 'protected',
      header: { Authorization: 'Bearer expired-runtime-matrix' },
      errorTitle: '简历加载失败',
    }));
    await new Promise((resolve) => setTimeout(resolve, 1700));
    assert.equal(session.hasMiniappSession(), false, 'real API 401 must clear the local session');
    assert.deepEqual(navigation, ['/pages/auth/login'], 'real API 401 must reLaunch login once');
    assert.equal(toasts.filter((title) => title === '请先登录').length, 1, '401 recovery must show one login toast');

    await session.loginMiniappByPassword({ mobile, password });
    navigation.length = 0;
    authGate.resetMiniappLoginRedirectState();
    const validHeader = session.createMiniappSessionHeader();

    await assert.rejects(mpRequest({
      path: '/api/v1/admin/accounts?page=1&pageSize=1',
      auth: 'protected',
      header: validHeader,
      errorTitle: '受保护读取失败',
    }));
    assert.equal(session.hasMiniappSession(), true, 'real API 403 must retain the local session');
    assert.deepEqual(navigation, [], 'real API 403 must not redirect to login');

    const failure = await startFailureServer(503);
    try {
      await assert.rejects(mpRequest({ path: failure.url, auth: 'protected', header: validHeader, errorTitle: '服务暂不可用' }));
      assert.equal(session.hasMiniappSession(), true, '503 must retain the local session');
    } finally {
      await new Promise<void>((resolve, reject) => failure.server.close((error) => error ? reject(error) : resolve()));
    }

    await assert.rejects(mpRequest({ path: 'http://127.0.0.1:9/unreachable', auth: 'protected', header: validHeader, errorTitle: '网络异常' }));
    assert.equal(session.hasMiniappSession(), true, 'network failure must retain the local session');
  } finally {
    session.clearMiniappSession();
  }

  console.info('miniapp auth session runtime matrix passed');
}

void main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
