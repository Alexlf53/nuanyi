import type { PlatformPermissionCode } from '@nuanyi/shared-kernel';

export interface AdminRoleDto {
  roleId: string;
  roleName: string;
  memberCount: number;
  scopeLabel: string;
  permissionCodes: PlatformPermissionCode[];
  updatedAtLabel: string;
}

export interface AdminRoleListDto {
  items: AdminRoleDto[];
}

export interface AdminRoleSaveDto {
  permissionCodes: PlatformPermissionCode[];
}
