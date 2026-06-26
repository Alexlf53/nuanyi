import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import {
  canAccessEnterpriseRoute,
  resolveEnterpriseMockRole,
} from '../enterprise-protection';
import { getEnterpriseSession } from '../../enterprise-session/enterprise-session';

describe('enterprise protected route decisions', () => {
  it('does not default to an admin mock session without an explicit mock role cookie', () => {
    assert.equal(resolveEnterpriseMockRole(undefined), null);
    assert.equal(resolveEnterpriseMockRole('unexpected'), null);
  });

  it('blocks HR users from direct account and role management access', async () => {
    const hrSession = await getEnterpriseSession('hr');

    assert.equal(canAccessEnterpriseRoute(hrSession, EnterprisePermissionCode.RbacManage), false);
  });
});
