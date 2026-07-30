import assert from 'node:assert/strict';
import test from 'node:test';

import { EnterprisePermissionCode, EnterpriseRoleCode } from '@nuanyi/shared-kernel';

import { loginEnterpriseByPassword } from './enterprise-auth-client';

const originalFetch = globalThis.fetch;

test('密码登录直接消费顶层企业 Session', async (t) => {
  t.after(() => {
    globalThis.fetch = originalFetch;
  });

  globalThis.fetch = async () => new Response(JSON.stringify({
    token: 'enterprise-session-token',
    surface: 'enterprise',
    accountId: 'account-1',
    companyId: 'company-1',
    mustChangePassword: false,
    roles: [EnterpriseRoleCode.Admin],
    permissions: [EnterprisePermissionCode.DashboardView],
  }), { status: 201 });

  const session = await loginEnterpriseByPassword({ phone: '13800000000', password: 'password' });

  assert.deepEqual(session, {
    token: 'enterprise-session-token',
    surface: 'enterprise',
    accountId: 'account-1',
    companyId: 'company-1',
    mustChangePassword: false,
    roles: [EnterpriseRoleCode.Admin],
    permissions: [EnterprisePermissionCode.DashboardView],
  });
});
