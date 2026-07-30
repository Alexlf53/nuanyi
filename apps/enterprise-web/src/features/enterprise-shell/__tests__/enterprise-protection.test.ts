import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CompanyAuthStatus, EnterprisePermissionCode, EnterpriseRoleCode } from '@nuanyi/shared-kernel';

import {
  canAccessEnterpriseRoute,
} from '../enterprise-protection';
import { getEnterpriseSession } from '../../enterprise-session/enterprise-session';

describe('enterprise protected route decisions', () => {
  it('rejects a missing enterprise API session', () => {
    assert.throws(() => getEnterpriseSession(undefined, CompanyAuthStatus.Approved), /企业登录状态缺失/);
  });

  it('blocks HR users from direct account and role management access', async () => {
    const hrSession = getEnterpriseSession(JSON.stringify({
      token: 'token-hr',
      mustChangePassword: false,
      companyId: 'company-1',
      accountId: 'account-hr',
      registeredCompanyName: '注册企业',
      accountName: '招聘专员',
      roles: [EnterpriseRoleCode.Hr],
      permissions: [EnterprisePermissionCode.JobView],
    }), CompanyAuthStatus.Approved);

    assert.equal(canAccessEnterpriseRoute(hrSession, EnterprisePermissionCode.RbacManage), false);
  });

  it('allows an API-backed admin roles and permissions session to manage RBAC', () => {
    const adminSession = getEnterpriseSession(JSON.stringify({
      token: 'token-admin',
      mustChangePassword: false,
      companyId: 'company-1',
      accountId: 'account-admin',
      registeredCompanyName: '注册企业',
      certifiedCompanyName: '认证企业',
      accountName: '管理员',
      roles: [EnterpriseRoleCode.Admin],
      permissions: [EnterprisePermissionCode.JobView, EnterprisePermissionCode.RbacManage],
    }), CompanyAuthStatus.Approved);

    assert.equal(canAccessEnterpriseRoute(adminSession, EnterprisePermissionCode.RbacManage), true);
    assert.equal(adminSession.company.name, '认证企业');
  });

  it('preserves the API-returned company authentication status in the session', () => {
    const rejectedSession = getEnterpriseSession(JSON.stringify({
      token: 'token-rejected',
      mustChangePassword: false,
      companyId: 'company-1',
      accountId: 'account-admin',
      registeredCompanyName: '注册企业',
      accountName: '管理员',
      roles: [EnterpriseRoleCode.Admin],
      permissions: [EnterprisePermissionCode.CompanyView],
    }), CompanyAuthStatus.Rejected);

    assert.equal(rejectedSession.company.authStatus, CompanyAuthStatus.Rejected);
    assert.equal(rejectedSession.company.name, '注册企业');
  });

  it('rejects sessions missing roles or permissions instead of defaulting admin access', () => {
    assert.throws(() => getEnterpriseSession(JSON.stringify({
      token: 'token-missing-roles',
      mustChangePassword: false,
      companyId: 'company-1',
      accountId: 'account-hr',
      permissions: [EnterprisePermissionCode.JobView],
    }), CompanyAuthStatus.Approved), /企业登录状态无效/);

    assert.throws(() => getEnterpriseSession(JSON.stringify({
      token: 'token-missing-permissions',
      mustChangePassword: false,
      companyId: 'company-1',
      accountId: 'account-hr',
      roles: [EnterpriseRoleCode.Hr],
    }), CompanyAuthStatus.Approved), /企业登录状态无效/);
  });
});
