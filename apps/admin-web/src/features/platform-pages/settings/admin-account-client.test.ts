import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { PlatformPermissionCode } from '@nuanyi/shared-kernel';
import { createAdminAccount, deleteAdminAccount, fetchAdminAccountRoleOptions, fetchAdminAccounts, saveAdminAccount } from './admin-account-client';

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
    permissions: [PlatformPermissionCode.AccountWrite],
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

describe('admin account unified edit', () => {
  it('preserves API status and status label when reading the account list', async () => {
    installAdminSession();
    globalThis.fetch = async () => new Response(JSON.stringify({
      success: true,
      data: {
        items: [{
          accountId: 'account-1',
          name: '李雷',
          phone: '15900000000',
          status: 'disabled',
          statusLabel: '已停用',
          roles: [],
        }],
        pagination: { page: 1, pageSize: 20, totalItems: 1, totalPages: 1 },
      },
    }), { status: 200 });

    const result = await fetchAdminAccounts({ page: 1, pageSize: 20 });

    assert.deepEqual(result.items[0], {
      accountId: 'account-1',
      key: 'account-1',
      name: '李雷',
      phone: '15900000000',
      status: 'disabled',
      statusLabel: '已停用',
      roles: [],
    });
  });

  it('writes name, roles, and status in order', async () => {
    installAdminSession();
    const requests: Array<{ path: string; method: string; body: string | undefined }> = [];
    globalThis.fetch = async (input, init) => {
      requests.push({ path: String(input), method: init?.method ?? 'GET', body: init?.body as string | undefined });
      return new Response(JSON.stringify({ success: true, data: { accountId: 'account-1' } }), { status: 200 });
    };

    await saveAdminAccount({
      accountId: 'account-1',
      name: '李雷',
      roleIds: ['reviewer'],
      status: 'disabled',
    });

    assert.deepEqual(requests, [
      { path: '/api/v1/admin/settings/accounts/account-1/name', method: 'PUT', body: JSON.stringify({ name: '李雷' }) },
      { path: '/api/v1/admin/settings/accounts/account-1/roles', method: 'PUT', body: JSON.stringify({ roleIds: ['reviewer'] }) },
      { path: '/api/v1/admin/settings/accounts/account-1/status', method: 'PATCH', body: JSON.stringify({ status: 'disabled' }) },
    ]);
  });

  it('deletes an account through the formal delete endpoint', async () => {
    installAdminSession();
    const requests: Array<{ path: string; method: string }> = [];
    globalThis.fetch = async (input, init) => {
      requests.push({ path: String(input), method: init?.method ?? 'GET' });
      return new Response(JSON.stringify({ success: true, data: { deleted: true } }), { status: 200 });
    };

    await deleteAdminAccount('account-2');

    assert.deepEqual(requests, [{ path: '/api/v1/admin/settings/accounts/account-2', method: 'DELETE' }]);
  });

  it('loads role names and submits the selected role id when creating an account', async () => {
    installAdminSession();
    const requests: Array<{ path: string; method: string; body: string | undefined }> = [];
    globalThis.fetch = async (input, init) => {
      const path = String(input);
      requests.push({ path, method: init?.method ?? 'GET', body: init?.body as string | undefined });
      if (path === '/api/v1/admin/settings/roles') {
        return new Response(JSON.stringify({
          success: true,
          data: {
            items: [{
              roleId: 'reviewer',
              roleName: '审核员',
              roleStatus: 'active',
              statusLabel: '已启用',
            }],
          },
        }), { status: 200 });
      }
      return new Response(JSON.stringify({
        success: true,
        data: {
          accountId: 'account-2',
          name: '韩梅梅',
          phone: '15900000001',
          status: 'active',
          statusLabel: '已启用',
          roles: [],
        },
      }), { status: 200 });
    };

    const options = await fetchAdminAccountRoleOptions();
    await createAdminAccount({ name: '韩梅梅', phone: '15900000001', roleId: options[0].roleId });

    assert.deepEqual(options, [{ roleId: 'reviewer', roleName: '审核员', roleStatus: 'active', statusLabel: '已启用' }]);
    assert.deepEqual(requests, [
      { path: '/api/v1/admin/settings/roles', method: 'GET', body: undefined },
      { path: '/api/v1/admin/settings/accounts', method: 'POST', body: JSON.stringify({ name: '韩梅梅', phone: '15900000001', roleId: 'reviewer' }) },
    ]);
  });
});
