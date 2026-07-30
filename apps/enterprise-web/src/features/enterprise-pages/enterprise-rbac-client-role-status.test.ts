import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { EnterpriseRoleCode } from '@nuanyi/shared-kernel';

import { enableEnterpriseRole } from './enterprise-rbac-client';

describe('enterprise role status adapter', () => {
  it('enables a role through the existing role status route and reads the response', async () => {
    const originalFetch = globalThis.fetch;
    let requestUrl = '';
    let requestInit: RequestInit | undefined;
    globalThis.fetch = async (input, init) => {
      requestUrl = String(input);
      requestInit = init;
      return new Response(JSON.stringify({
        success: true,
        data: {
          roleId: 'role-1',
          roleName: '招聘专员',
          isSystemPreset: false,
          memberCount: 1,
          menuScopeLabel: '职位管理',
          dataScopeLabel: '本企业',
          statusLabel: '停用',
          roleStatus: 'active',
          permissionCodes: [],
          updatedAtLabel: '2026-07-30 12:00',
        },
      }), { status: 200 });
    };

    try {
      const role = await enableEnterpriseRole('role-1', {
        token: 'token-1',
        permissions: [],
        companyId: 'company-1',
        accountId: 'account-1',
        roles: [EnterpriseRoleCode.Admin],
      });

      assert.equal(requestUrl, '/api/v1/enterprise/roles/role-1/status');
      assert.equal(requestInit?.method, 'PATCH');
      assert.equal(requestInit?.body, JSON.stringify({ roleStatus: 'active' }));
      assert.equal(role.isSystemPreset, false);
      assert.equal(role.status, 'enabled');
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
