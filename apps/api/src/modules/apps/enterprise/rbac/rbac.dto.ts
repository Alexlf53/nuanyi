import type { EnterprisePermissionCode } from '@nuanyi/shared-kernel';
import type { EnterpriseRoleCode } from '@nuanyi/shared-kernel';

export interface EnterpriseAccountCreateDto {
  name: string;
  phone: string;
  roleId?: EnterpriseRoleCode;
  roleCode?: EnterpriseRoleCode;
}

export interface EnterpriseAccountRoleDto {
  roleId: string;
  roleName: string;
  roleStatus: 'active' | 'disabled';
  protected: boolean;
  scopeLabel: string;
}

export interface EnterpriseAccountDto {
  accountId: string;
  name: string;
  phone: string;
  roles: EnterpriseAccountRoleDto[];
  roleName: string;
  scopeLabel: string;
  statusLabel: string;
  lastActiveAtLabel: string;
}

export interface EnterpriseRoleDto {
  roleId: string;
  roleName: string;
  memberCount: number;
  menuScopeLabel: string;
  dataScopeLabel: string;
  statusLabel: string;
  permissionCodes: EnterprisePermissionCode[];
  updatedAtLabel: string;
}

export interface EnterpriseAccountListDto {
  items: EnterpriseAccountDto[];
}

export interface EnterpriseRoleListDto {
  items: EnterpriseRoleDto[];
}

export interface EnterpriseRoleSaveDto {
  permissionCodes: EnterprisePermissionCode[];
}

export interface EnterpriseRoleCreateDto {
  roleId: string;
  roleName: string;
  permissionCodes?: EnterprisePermissionCode[];
}

export interface EnterpriseRoleStatusUpdateDto {
  roleStatus: 'active' | 'disabled';
}

export interface EnterpriseAccountRoleReplaceDto {
  roleIds: string[];
}

export interface EnterpriseAccountRoleListDto {
  items: EnterpriseAccountRoleDto[];
}
