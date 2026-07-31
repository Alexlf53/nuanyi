import type { AdminRoleViewModel } from './admin-rbac-client';

export function getRoleDeleteBlockReason(role: AdminRoleViewModel) {
  if (role.isSystemPreset) {
    return '默认角色不允许删除';
  }

  if (role.roleStatus === 'active') {
    return '请先停用角色后再删除';
  }
}
