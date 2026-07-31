import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';

import { changeAdminCurrentPassword, fetchAdminCurrentIdentity } from './admin-auth-client';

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
  storage.set('nuanyi.admin.session', JSON.stringify({
    token: 'admin-token',
    accountId: 'admin-1',
    roles: ['platform_admin'],
    permissions: [],
  }));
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

describe('admin current account APIs', () => {
  it('reads the current account identity through the bearer transport', async () => {
    installAdminSession();
    let request: { path: string; authorization: string | undefined } | undefined;
    globalThis.fetch = async (input, init) => {
      request = {
        path: String(input),
        authorization: new Headers(init?.headers).get('Authorization') ?? undefined,
      };
      return new Response(JSON.stringify({
        success: true,
        data: {
          accountId: 'admin-1',
          accountName: '平台管理员',
          roles: ['platform_admin'],
          permissions: [],
          mustChangePassword: false,
        },
      }), { status: 200 });
    };

    const identity = await fetchAdminCurrentIdentity();

    assert.equal(identity.accountName, '平台管理员');
    assert.deepEqual(request, { path: '/api/v1/admin/auth/me', authorization: 'Bearer admin-token' });
  });

  it('submits the current password and new password through the bearer transport', async () => {
    installAdminSession();
    let request: { path: string; method: string; authorization: string | undefined; body: string | undefined } | undefined;
    globalThis.fetch = async (input, init) => {
      request = {
        path: String(input),
        method: init?.method ?? 'GET',
        authorization: new Headers(init?.headers).get('Authorization') ?? undefined,
        body: init?.body as string | undefined,
      };
      return new Response(JSON.stringify({ success: true, data: { changed: true } }), { status: 200 });
    };

    await changeAdminCurrentPassword({ currentPassword: 'old-password', newPassword: 'new-password' });

    assert.deepEqual(request, {
      path: '/api/v1/admin/auth/change-password/current',
      method: 'POST',
      authorization: 'Bearer admin-token',
      body: JSON.stringify({ currentPassword: 'old-password', newPassword: 'new-password' }),
    });
  });
});
