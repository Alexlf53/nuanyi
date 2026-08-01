import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { PlatformPermissionCode } from '@nuanyi/shared-kernel';
import { adminRbacClient } from './admin-rbac-client';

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

describe('admin role unified edit', () => {
  it('saves role profile and status before reading back the current role', async () => {
    const storage = new Map<string, string>();
    storage.set('nuanyi.admin.session', JSON.stringify({
      token: 'admin-token',
      accountId: 'admin-1',
      roles: ['platform_admin'],
      permissions: [PlatformPermissionCode.RoleWrite],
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
    const requests: Array<{ path: string; method: string; body: string | undefined }> = [];
    const role = {
      roleId: 'custom-reviewer',
      roleName: '审核专员',
      memberCount: 2,
      protected: false,
      isSystemPreset: false,
      roleStatus: 'disabled',
      scopeLabel: '平台全局',
      permissionCodes: [PlatformPermissionCode.AuditReview],
      updatedAtLabel: '刚刚',
    };
    globalThis.fetch = async (input, init) => {
      requests.push({
        path: String(input),
        method: init?.method ?? 'GET',
        body: init?.body as string | undefined,
      });
      return new Response(JSON.stringify({ success: true, data: role }), { status: 200 });
    };

    const result = await adminRbacClient.saveProfileAndStatus({
      roleId: 'custom-reviewer',
      roleName: '审核专员',
      scopeLabel: '平台全局',
      permissionCodes: [PlatformPermissionCode.AuditReview],
      roleStatus: 'disabled',
    });

    assert.deepEqual(requests, [
      {
        path: '/api/v1/admin/settings/roles/custom-reviewer',
        method: 'PUT',
        body: JSON.stringify({
          roleName: '审核专员',
          scopeLabel: '平台全局',
          permissionCodes: [PlatformPermissionCode.AuditReview],
        }),
      },
      {
        path: '/api/v1/admin/settings/roles/custom-reviewer/status',
        method: 'PATCH',
        body: JSON.stringify({ roleStatus: 'disabled' }),
      },
      {
        path: '/api/v1/admin/settings/roles/custom-reviewer',
        method: 'GET',
        body: undefined,
      },
    ]);
    assert.equal(result.roleStatus, 'disabled');
    assert.equal(result.isSystemPreset, false);
    assert.equal(result.updatedAt, '刚刚');
  });
});
