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

export interface AdminAccountRoleDto {
  roleId: string;
  roleName: string;
  roleStatus: 'active' | 'disabled';
  protected: boolean;
}

export interface AdminAccountDto {
  accountId: string;
  name: string;
  phone: string;
  status: 'active' | 'disabled';
  roles: AdminAccountRoleDto[];
  roleCode?: string;
}

export interface AdminAccountListDto {
  items: AdminAccountDto[];
}

export interface AdminAccountRoleListDto {
  items: AdminAccountRoleDto[];
}

export interface AdminAccountCreateDto {
  name: string;
  phone: string;
  roleId: string;
}

export interface AdminAccountStatusUpdateDto {
  status: 'active' | 'disabled';
}

export interface AdminAccountRoleReplaceDto {
  roleIds: string[];
}
