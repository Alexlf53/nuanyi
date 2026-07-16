import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { EnterprisePermissionCode, EnterpriseRoleCode } from '@nuanyi/shared-kernel';

import {
  canAccessEnterpriseRoute,
} from '../enterprise-protection';
import { getEnterpriseSession } from '../../enterprise-session/enterprise-session';

describe('enterprise protected route decisions', () => {
  it('rejects a missing enterprise API session', () => {
    assert.throws(() => getEnterpriseSession(undefined), /企业登录状态缺失/);
  });

  it('blocks HR users from direct account and role management access', async () => {
    const hrSession = getEnterpriseSession(JSON.stringify({
      token: 'token-hr',
      mustChangePassword: false,
      companyId: 'company-1',
      accountId: 'account-hr',
      roles: [EnterpriseRoleCode.Hr],
      permissions: [EnterprisePermissionCode.JobView],
    }));

    assert.equal(canAccessEnterpriseRoute(hrSession, EnterprisePermissionCode.RbacManage), false);
  });

  it('allows an API-backed admin roles and permissions session to manage RBAC', () => {
    const adminSession = getEnterpriseSession(JSON.stringify({
      token: 'token-admin',
      mustChangePassword: false,
      companyId: 'company-1',
      accountId: 'account-admin',
      roles: [EnterpriseRoleCode.Admin],
      permissions: [EnterprisePermissionCode.JobView, EnterprisePermissionCode.RbacManage],
    }));

    assert.equal(canAccessEnterpriseRoute(adminSession, EnterprisePermissionCode.RbacManage), true);
  });

  it('rejects sessions missing roles or permissions instead of defaulting admin access', () => {
    assert.throws(() => getEnterpriseSession(JSON.stringify({
      token: 'token-missing-roles',
      mustChangePassword: false,
      companyId: 'company-1',
      accountId: 'account-hr',
      permissions: [EnterprisePermissionCode.JobView],
    })), /企业登录状态无效/);

    assert.throws(() => getEnterpriseSession(JSON.stringify({
      token: 'token-missing-permissions',
      mustChangePassword: false,
      companyId: 'company-1',
      accountId: 'account-hr',
      roles: [EnterpriseRoleCode.Hr],
    })), /企业登录状态无效/);
  });
});
