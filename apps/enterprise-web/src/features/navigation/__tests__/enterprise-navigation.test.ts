import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  EnterpriseDataScope,
  EnterprisePermissionCode,
  EnterpriseRoleCode,
  CompanyAuthStatus,
  type EnterpriseSession,
  enterpriseAdminPermissions,
  enterpriseHrPermissions,
} from '@nuanyi/shared-kernel';

import { getVisibleNavigationItems } from '../enterprise-navigation';

function createSession(
  role: EnterpriseRoleCode,
  permissions: EnterprisePermissionCode[],
): EnterpriseSession {
  return {
    account: {
      id: `account-${role}`,
      name: role === EnterpriseRoleCode.Admin ? '企业管理员' : '企业 HR',
      phone: role === EnterpriseRoleCode.Admin ? '13800000000' : '13900000000',
    },
    company: {
      id: 'company-1',
      name: '暖益科技有限公司',
      shortName: '暖益科技',
      authStatus: CompanyAuthStatus.Approved,
    },
    roles: [role],
    permissions,
    dataScope: role === EnterpriseRoleCode.Admin ? EnterpriseDataScope.Company : EnterpriseDataScope.Self,
  };
}

describe('enterprise navigation permissions', () => {
  it('shows account and role management to enterprise admins', () => {
    const items = getVisibleNavigationItems(
      createSession(EnterpriseRoleCode.Admin, [...enterpriseAdminPermissions]),
    );

    assert.equal(items.some((item) => item.href === '/settings/accounts'), true);
    assert.equal(items.some((item) => item.href === '/settings/roles'), true);
  });

  it('hides account and role management from enterprise HR users', () => {
    const items = getVisibleNavigationItems(
      createSession(EnterpriseRoleCode.Hr, [...enterpriseHrPermissions]),
    );

    assert.equal(items.some((item) => item.href === '/settings/accounts'), false);
    assert.equal(items.some((item) => item.href === '/settings/roles'), false);
    assert.equal(items.some((item) => item.href === '/jobs'), true);
    assert.equal(items.some((item) => item.href === '/applications'), true);
  });
});
