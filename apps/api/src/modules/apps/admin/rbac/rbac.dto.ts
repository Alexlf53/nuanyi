import type {
  AdminAccountCreateDto as SharedAdminAccountCreateDto,
  AdminAccountDeleteResponseDto as SharedAdminAccountDeleteResponseDto,
  AdminAccountDto as SharedAdminAccountDto,
  AdminAccountListDto as SharedAdminAccountListDto,
  AdminAccountListQueryDto as SharedAdminAccountListQueryDto,
  AdminAccountNameUpdateRequestDto as SharedAdminAccountNameUpdateRequestDto,
  AdminAccountRoleDto as SharedAdminAccountRoleDto,
  AdminAccountRoleListDto as SharedAdminAccountRoleListDto,
  AdminAccountRoleReplaceRequestDto as SharedAdminAccountRoleReplaceRequestDto,
  AdminAccountStatusUpdateRequestDto as SharedAdminAccountStatusUpdateRequestDto,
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

export type AdminAccountRoleDto = SharedAdminAccountRoleDto;

export type AdminAccountDto = SharedAdminAccountDto;

export type AdminAccountListDto = SharedAdminAccountListDto;

export type AdminAccountListQueryDto = SharedAdminAccountListQueryDto;

export type AdminAccountRoleListDto = SharedAdminAccountRoleListDto;

export type AdminAccountCreateDto = SharedAdminAccountCreateDto;

export type AdminAccountDeleteResponseDto = SharedAdminAccountDeleteResponseDto;

export type AdminAccountNameUpdateDto = SharedAdminAccountNameUpdateRequestDto;

export type AdminAccountStatusUpdateDto = SharedAdminAccountStatusUpdateRequestDto;

export type AdminAccountRoleReplaceDto = SharedAdminAccountRoleReplaceRequestDto;
