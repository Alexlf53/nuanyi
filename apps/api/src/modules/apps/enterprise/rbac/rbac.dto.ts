import type { EnterprisePermissionCode } from '@nuanyi/shared-kernel';
import type {
  EnterpriseAccountNameUpdateRequestDto,
  EnterpriseAccountStatusUpdateRequestDto,
  EnterpriseAccountDto as SharedEnterpriseAccountDto,
  EnterpriseAccountRoleDto as SharedEnterpriseAccountRoleDto,
  EnterpriseAccountListDto as SharedEnterpriseAccountListDto,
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

export type EnterpriseAccountRoleDto = SharedEnterpriseAccountRoleDto;
export type EnterpriseAccountDto = SharedEnterpriseAccountDto;

export type EnterpriseRoleDto = EnterpriseRbacRoleDto;

export type EnterpriseAccountListDto = SharedEnterpriseAccountListDto;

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
