import type { EnterprisePermissionCode } from '@nuanyi/shared-kernel';
import type { EnterpriseRoleCode } from '@nuanyi/shared-kernel';

export interface EnterpriseAccountCreateDto { name: string; phone: string; roleCode: EnterpriseRoleCode; }

export interface EnterpriseAccountDto {
  accountId: string;
  name: string;
  phone: string;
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
