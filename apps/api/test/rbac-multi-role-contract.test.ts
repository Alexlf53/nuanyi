import assert from 'node:assert/strict';
import type {
  RbacAccountRoleBindingContract,
  RbacAccountRoleBindingResult,
  RbacRoleContract,
} from '@nuanyi/shared-kernel';

const role: RbacRoleContract = {
  roleId: 'platform_admin',
  roleName: '平台管理员',
  roleStatus: 'active',
  protected: true,
  memberCount: 1,
  permissionCodes: ['platform:account:write'],
};
const secondaryRole: RbacRoleContract = {
  roleId: 'service_supervisor',
  roleName: '服务主管',
  roleStatus: 'disabled',
  protected: false,
  memberCount: 3,
  permissionCodes: ['platform:lead:read'],
};
const binding: RbacAccountRoleBindingContract = {
  accountId: 'account-1',
  roles: [role, secondaryRole],
  roleCode: 'platform_admin',
  audit: { operatedAt: new Date().toISOString(), operatorAccountId: 'admin-1' },
};
const result: RbacAccountRoleBindingResult = {
  accountId: binding.accountId,
  roles: binding.roles,
  addedRoleIds: ['platform_admin'],
  removedRoleIds: [],
  roleCode: binding.roleCode,
  audit: { operatedAt: new Date().toISOString(), operatorAccountId: 'admin-1' },
};

assert.equal(result.roles[0].protected, true);
assert.equal(result.roles[0].roleStatus, 'active');
assert.equal(result.roles[1].roleStatus, 'disabled');
assert.equal(result.roles[1].protected, false);
assert.equal(result.roles.length, 2);
assert.equal(result.addedRoleIds.length, 1);
assert.equal(result.removedRoleIds.length, 0);
assert.equal(result.roleCode, 'platform_admin');
assert.equal(result.audit.operatorAccountId, 'admin-1');
assert.equal(typeof result.audit.operatedAt, 'string');

const bindingWithoutCompatibilityRoleCode: RbacAccountRoleBindingContract = {
  accountId: 'account-2',
  roles: [secondaryRole],
};
assert.equal(bindingWithoutCompatibilityRoleCode.roleCode, undefined);
console.log('rbac multi role contract passed');
