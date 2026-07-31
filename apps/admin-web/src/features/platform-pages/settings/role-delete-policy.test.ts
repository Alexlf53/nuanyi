import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { AdminRoleViewModel } from './admin-rbac-client';
import { getRoleDeleteBlockReason } from './role-delete-policy';

function role(overrides: Partial<AdminRoleViewModel>): AdminRoleViewModel {
  return {
    key: 'reviewer',
    role: '审核员',
    users: 0,
    isSystemPreset: false,
    roleStatus: 'disabled',
    scope: '平台全局',
    scopeLabel: '平台全局',
    permissionCodes: [],
    updatedAt: '2026-07-31 16:00',
    ...overrides,
  };
}

describe('platform role delete policy', () => {
  it('blocks deletion for a default role', () => {
    assert.equal(getRoleDeleteBlockReason(role({ isSystemPreset: true })), '默认角色不允许删除');
  });

  it('blocks deletion for an enabled custom role', () => {
    assert.equal(getRoleDeleteBlockReason(role({ roleStatus: 'active' })), '请先停用角色后再删除');
  });

  it('allows deletion for a disabled custom role', () => {
    assert.equal(getRoleDeleteBlockReason(role({ isSystemPreset: false, roleStatus: 'disabled' })), undefined);
  });
});
