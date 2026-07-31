import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { fetchOperationLogs } from './operation-log-api';

const originalFetch = globalThis.fetch;
const originalWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');

afterEach(() => {
  globalThis.fetch = originalFetch;
  if (originalWindow) {
    Object.defineProperty(globalThis, 'window', originalWindow);
  } else {
    Reflect.deleteProperty(globalThis, 'window');
  }
});

function installAdminSession() {
  const storage = new Map<string, string>();
  storage.set('nuanyi.admin.session', JSON.stringify({ token: 'admin-token', accountId: 'admin-1', roles: [], permissions: [] }));
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: {
      localStorage: {
        getItem: (key: string) => storage.get(key) ?? null,
        setItem: (key: string, value: string) => storage.set(key, value),
        removeItem: (key: string) => storage.delete(key),
      },
      dispatchEvent: () => true,
    },
  });
}

describe('operation log display', () => {
  it('formats the API operation time for the table', async () => {
    installAdminSession();
    globalThis.fetch = async () => new Response(JSON.stringify({
      success: true,
      data: {
        items: [{
          logId: 'log-1',
          operatorName: 'Alex',
          action: '登录',
          module: '认证会话',
          targetObject: 'admin',
          result: 'success',
          operatedAt: '2026-07-31T11:01:57.199Z',
        }],
        pagination: { page: 1, pageSize: 20, totalItems: 1, totalPages: 1 },
      },
    }), { status: 200 });

    const result = await fetchOperationLogs({ page: 1, pageSize: 20 });

    assert.equal(result.items[0].createdAt, '2026-07-31 19:01:57');
  });
});
