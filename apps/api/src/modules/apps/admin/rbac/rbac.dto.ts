import type { PlatformPermissionCode } from '@nuanyi/shared-kernel';

export interface AdminRoleDto {
  roleId: string;
  roleName: string;
  memberCount: number;
  protected: boolean;
  roleStatus: 'active' | 'disabled';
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

export interface AdminRoleCreateDto {
  roleId: string;
  roleName: string;
  scopeLabel?: string;
  permissionCodes?: PlatformPermissionCode[];
}

export interface AdminRoleStatusUpdateDto {
  roleStatus: 'active' | 'disabled';
}
