import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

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
      companyId: 'company-1',
      accountId: 'account-hr',
      roleCode: 'enterprise_hr',
    }));

    assert.equal(canAccessEnterpriseRoute(hrSession, EnterprisePermissionCode.RbacManage), false);
  });
});
