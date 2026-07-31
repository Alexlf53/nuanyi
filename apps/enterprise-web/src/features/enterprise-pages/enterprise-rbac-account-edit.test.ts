import assert from 'node:assert/strict';
import test from 'node:test';

import { enterpriseAccountUiContract, enterpriseRbacEndpoints } from './enterprise-rbac-client';

test('账号编辑使用名称、角色和状态的正式写契约', () => {
  assert.deepEqual(enterpriseAccountUiContract.updateName, {
    method: 'PUT',
    path: enterpriseRbacEndpoints.accountName,
    requestFields: ['name'],
    responseFields: ['accountId', 'name'],
    available: true,
  });
  assert.deepEqual(enterpriseAccountUiContract.assignRole, {
    method: 'PUT',
    path: enterpriseRbacEndpoints.accountRoles,
    requestFields: ['roleIds'],
    responseFields: ['accountId', 'roles', 'statusLabel', 'lastActiveAtLabel'],
    available: true,
  });
  assert.deepEqual(enterpriseAccountUiContract.updateStatus, {
    method: 'PATCH',
    path: enterpriseRbacEndpoints.accountStatus,
    requestFields: ['status'],
    responseFields: ['accountId', 'status'],
    available: true,
  });
});
