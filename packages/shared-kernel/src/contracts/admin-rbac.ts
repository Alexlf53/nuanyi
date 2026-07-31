import type { PlatformPermissionCode } from '../permissions';

export type AdminRbacStatus = 'active' | 'disabled';

export interface AdminAccountRoleDto {
  roleId: string;
  roleName: string;
  roleStatus: AdminRbacStatus;
  statusLabel: string;
  protected: boolean;
}

export interface AdminAccountDto {
  accountId: string;
  name: string;
  phone: string;
  status: AdminRbacStatus;
  statusLabel: string;
  roles: AdminAccountRoleDto[];
}

export interface AdminAccountListDto {
  items: AdminAccountDto[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
}

export interface AdminAccountListQueryDto {
  page?: string;
  pageSize?: string;
}

export interface AdminAccountRoleListDto {
  items: AdminAccountRoleDto[];
}

export interface AdminAccountCreateDto {
  name: string;
  phone: string;
  roleId: string;
}

export interface AdminAccountNameUpdateRequestDto {
  name: string;
}

export interface AdminAccountNameUpdateResponseDto {
  accountId: string;
  name: string;
}

export interface AdminAccountStatusUpdateRequestDto {
  status: AdminRbacStatus;
}

export interface AdminAccountStatusUpdateResponseDto {
  accountId: string;
  status: AdminRbacStatus;
}

export interface AdminAccountDeleteResponseDto {
  deleted: true;
}

export interface AdminAccountRoleReplaceRequestDto {
  roleIds: string[];
}

export interface AdminRoleDto {
  roleId: string;
  roleName: string;
  memberCount: number;
  protected: boolean;
  isSystemPreset: boolean;
  roleStatus: AdminRbacStatus;
  statusLabel: string;
  scopeLabel: string;
  permissionCodes: PlatformPermissionCode[];
  menuPermissionCodes: PlatformPermissionCode[];
  buttonPermissionCodes: PlatformPermissionCode[];
  updatedAtLabel: string;
}

export interface AdminRoleListDto {
  items: AdminRoleDto[];
}

export interface AdminRoleUpdateDto {
  roleName: string;
  scopeLabel?: string;
  permissionCodes: PlatformPermissionCode[];
}

export interface AdminRoleCreateDto {
  roleId: string;
  roleName: string;
  scopeLabel?: string;
  permissionCodes?: PlatformPermissionCode[];
}

export interface AdminRoleStatusUpdateDto {
  roleStatus: AdminRbacStatus;
}
