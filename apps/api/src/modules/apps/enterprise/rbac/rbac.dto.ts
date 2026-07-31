import type { EnterprisePermissionCode } from '@nuanyi/shared-kernel';
import type {
  EnterpriseAccountNameUpdateRequestDto,
  EnterpriseAccountStatusUpdateRequestDto,
  EnterpriseRbacAccountListQueryDto,
  EnterpriseRbacRoleDto,
  EnterpriseRbacListQueryDto,
  PageMetaDto,
} from '@nuanyi/shared-kernel';

export interface EnterpriseAccountCreateDto {
  name: string;
  phone: string;
  roleId?: string;
  roleCode?: string;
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

export type EnterpriseRoleDto = EnterpriseRbacRoleDto;

export interface EnterpriseAccountListDto {
  items: EnterpriseAccountDto[];
  pagination: PageMetaDto;
}

export interface EnterpriseRoleListDto {
  items: EnterpriseRoleDto[];
  pagination: PageMetaDto;
}

export type { EnterpriseRbacAccountListQueryDto as EnterpriseAccountListQueryDto, EnterpriseRbacListQueryDto as EnterpriseRoleListQueryDto };

export interface EnterpriseRoleCreateDto {
  roleName: string;
  permissionCodes?: EnterprisePermissionCode[];
}

export interface EnterpriseRoleStatusUpdateDto {
  roleStatus: 'active' | 'disabled';
}

export interface EnterpriseAccountRoleReplaceDto {
  roleIds: string[];
}

export type EnterpriseAccountNameUpdateDto = EnterpriseAccountNameUpdateRequestDto;
export type EnterpriseAccountStatusUpdateDto = EnterpriseAccountStatusUpdateRequestDto;

export interface EnterpriseRoleSaveDto {
  roleName?: string;
  permissionCodes: EnterprisePermissionCode[];
}

export interface EnterpriseAccountRoleListDto {
  items: EnterpriseAccountRoleDto[];
}
