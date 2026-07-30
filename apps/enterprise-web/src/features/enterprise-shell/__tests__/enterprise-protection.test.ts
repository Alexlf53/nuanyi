import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  CompanyAuthStatus,
  EnterprisePermissionCode,
  EnterpriseRoleCode,
  type CompanyOnboardingProfileDto,
} from '@nuanyi/shared-kernel';

import {
  canAccessEnterpriseRoute,
} from '../enterprise-protection';
import { getEnterpriseSession } from '../../enterprise-session/enterprise-session';

const approvedProfile = {
  authStatus: CompanyAuthStatus.Approved,
  companyName: '认证企业',
  companyShortName: '认证简称',
  recruitmentContactName: '管理员',
  recruitmentContactMobile: '13800000000',
} satisfies Pick<CompanyOnboardingProfileDto, 'authStatus' | 'companyName' | 'companyShortName' | 'recruitmentContactName' | 'recruitmentContactMobile'>;

describe('enterprise protected route decisions', () => {
  it('rejects a missing enterprise API session', () => {
    assert.throws(() => getEnterpriseSession(undefined, null), /企业登录状态缺失/);
  });

  it('blocks HR users from direct account and role management access', async () => {
    const hrSession = getEnterpriseSession(JSON.stringify({
      token: 'token-hr',
      surface: 'enterprise',
      mustChangePassword: false,
      companyId: 'company-1',
      accountId: 'account-hr',
      roles: [EnterpriseRoleCode.Hr],
      permissions: [EnterprisePermissionCode.JobView],
    }), approvedProfile);

    assert.equal(canAccessEnterpriseRoute(hrSession, EnterprisePermissionCode.RbacManage), false);
  });

  it('allows an API-backed admin roles and permissions session to manage RBAC', () => {
    const adminSession = getEnterpriseSession(JSON.stringify({
      token: 'token-admin',
      surface: 'enterprise',
      mustChangePassword: false,
      companyId: 'company-1',
      accountId: 'account-admin',
      roles: [EnterpriseRoleCode.Admin],
      permissions: [EnterprisePermissionCode.JobView, EnterprisePermissionCode.RbacManage],
    }), approvedProfile);

    assert.equal(canAccessEnterpriseRoute(adminSession, EnterprisePermissionCode.RbacManage), true);
    assert.equal(adminSession.company.name, approvedProfile.companyName);
    assert.equal(adminSession.account.name, approvedProfile.recruitmentContactName);
  });

  it('preserves the API-returned company authentication status in the session', () => {
    const rejectedSession = getEnterpriseSession(JSON.stringify({
      token: 'token-rejected',
      surface: 'enterprise',
      mustChangePassword: false,
      companyId: 'company-1',
      accountId: 'account-admin',
      roles: [EnterpriseRoleCode.Admin],
      permissions: [EnterprisePermissionCode.CompanyView],
    }), {
      ...approvedProfile,
      authStatus: CompanyAuthStatus.Rejected,
    });

    assert.equal(rejectedSession.company.authStatus, CompanyAuthStatus.Rejected);
    assert.equal(rejectedSession.company.name, approvedProfile.companyName);
  });

});
