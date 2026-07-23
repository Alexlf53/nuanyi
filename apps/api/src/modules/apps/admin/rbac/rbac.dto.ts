import type {
  AdminRoleCreateDto as SharedAdminRoleCreateDto,
  AdminRoleDto as SharedAdminRoleDto,
  AdminRoleListDto as SharedAdminRoleListDto,
  AdminRoleStatusUpdateDto as SharedAdminRoleStatusUpdateDto,
  AdminRoleUpdateDto as SharedAdminRoleUpdateDto,
} from '@nuanyi/shared-kernel';

export type AdminRoleDto = SharedAdminRoleDto;

export type AdminRoleListDto = SharedAdminRoleListDto;

export type AdminRoleSaveDto = Partial<SharedAdminRoleUpdateDto> & Pick<SharedAdminRoleUpdateDto, 'permissionCodes'>;

export type AdminRoleCreateDto = SharedAdminRoleCreateDto;

export type AdminRoleStatusUpdateDto = SharedAdminRoleStatusUpdateDto;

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

export interface AdminAccountStatusUpdateDto {
  status: 'active' | 'disabled';
}

export interface AdminAccountRoleReplaceDto {
  roleIds: string[];
}
