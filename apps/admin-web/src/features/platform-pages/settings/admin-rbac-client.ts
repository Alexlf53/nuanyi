'use client';

import { PermissionType, PlatformPermissionCode, platformPermissionDefinitions } from '@nuanyi/shared-kernel';
import type { AdminRoleDto as SharedAdminRoleDto, AdminRoleUpdateDto } from '@nuanyi/shared-kernel';
import { requestAdminJson } from '../shared/admin-api-client';

export type AdminRoleViewModel = {
  key: string;
  role: string;
  users: number;
  protected: boolean;
  roleStatus: 'active' | 'disabled';
  scope: string;
  scopeLabel: string;
  permissionCodes: PlatformPermissionCode[];
  updatedAt: string;
};

export type AdminRoleDetailViewModel = AdminRoleViewModel;

export type AdminRoleSavePayload = {
  roleId: string;
} & AdminRoleUpdateDto;

export type AdminRoleSaveWithStatusPayload = AdminRoleSavePayload & {
  roleStatus: AdminRoleDto['roleStatus'];
};

export type AdminRoleCreatePayload = {
  roleId: string;
  roleName: string;
  scopeLabel?: string;
  permissionCodes: PlatformPermissionCode[];
};

type AdminRoleDto = SharedAdminRoleDto;

type AdminRoleListResponse = {
  items: AdminRoleDto[];
};

export type AdminPermissionOption = {
  code: PlatformPermissionCode;
  name: string;
  type: PermissionType;
  description: string;
};

export const adminRbacPermissionOptions: AdminPermissionOption[] = Object.values(platformPermissionDefinitions);

export const adminRbacPermissionOptionsByCode = Object.fromEntries(
  adminRbacPermissionOptions.map((permission) => [permission.code, permission]),
) as Record<PlatformPermissionCode, AdminPermissionOption>;

export function getAdminRbacPermissionSectionTitle(type: PermissionType) {
  if (type === PermissionType.Menu) {
    return '菜单权限';
  }

  if (type === PermissionType.Button) {
    return '按钮权限';
  }

  return '数据权限';
}

export class AdminRbacApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'AdminRbacApiError';
  }
}

export const adminRbacEndpoints = {
  list: 'GET /api/v1/admin/settings/roles',
  detail: 'GET /api/v1/admin/settings/roles/:roleId',
  save: 'PUT /api/v1/admin/settings/roles/:roleId',
  create: 'POST /api/v1/admin/settings/roles',
  updateStatus: 'PATCH /api/v1/admin/settings/roles/:roleId/status',
  delete: 'DELETE /api/v1/admin/settings/roles/:roleId',
} as const;

function toRoleViewModel(role: AdminRoleDto): AdminRoleViewModel {
  if (
    typeof role.roleId !== 'string' ||
    typeof role.roleName !== 'string' ||
    typeof role.memberCount !== 'number' ||
    typeof role.protected !== 'boolean' ||
    (role.roleStatus !== 'active' && role.roleStatus !== 'disabled') ||
    typeof role.scopeLabel !== 'string' ||
    !Array.isArray(role.permissionCodes) ||
    !role.permissionCodes.every((code) => typeof code === 'string' && code in adminRbacPermissionOptionsByCode) ||
    typeof role.updatedAtLabel !== 'string'
  ) {
    throw new AdminRbacApiError('角色权限接口响应格式错误', 502);
  }

  return {
    key: role.roleId,
    role: role.roleName,
    users: role.memberCount,
    protected: role.protected,
    roleStatus: role.roleStatus,
    scope: role.scopeLabel || '未配置',
    scopeLabel: role.scopeLabel,
    permissionCodes: role.permissionCodes as PlatformPermissionCode[],
    updatedAt: role.updatedAtLabel || '-',
  };
}

function requestJson<T>(path: string, init?: RequestInit) {
  return requestAdminJson<T>(path, {
    init,
    requireAdminBearer: true,
    invalidEnvelopeMessage: '角色权限接口响应格式错误',
    createError: (message, status) => new AdminRbacApiError(message, status),
  });
}

export const adminRbacClient = {
  async list() {
    const data = await requestJson<AdminRoleListResponse | AdminRoleDto[]>('/api/v1/admin/settings/roles');
    const items = Array.isArray(data) ? data : data.items;
    if (!Array.isArray(items)) {
      throw new AdminRbacApiError('角色列表接口响应格式错误', 502);
    }
    return items.map(toRoleViewModel);
  },
  async detail(roleId: string) {
    const data = await requestJson<AdminRoleDto>(`/api/v1/admin/settings/roles/${encodeURIComponent(roleId)}`);
    return toRoleViewModel(data);
  },
  async save(payload: AdminRoleSavePayload) {
    const { roleId, ...update } = payload;
    await requestJson<unknown>(`/api/v1/admin/settings/roles/${encodeURIComponent(roleId)}`, {
      method: 'PUT',
      body: JSON.stringify(update),
    });
    return this.detail(roleId);
  },
  async saveProfileAndStatus(payload: AdminRoleSaveWithStatusPayload) {
    const { roleId, roleStatus, ...update } = payload;
    await requestJson<AdminRoleDto>(`/api/v1/admin/settings/roles/${encodeURIComponent(roleId)}`, {
      method: 'PUT',
      body: JSON.stringify(update),
    });
    await requestJson<AdminRoleDto>(`/api/v1/admin/settings/roles/${encodeURIComponent(roleId)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ roleStatus }),
    });
    return this.detail(roleId);
  },
  async create(payload: AdminRoleCreatePayload) {
    return toRoleViewModel(await requestJson<AdminRoleDto>('/api/v1/admin/settings/roles', {
      method: 'POST',
      body: JSON.stringify(payload),
    }));
  },
  async updateStatus(roleId: string, roleStatus: 'active' | 'disabled') {
    return toRoleViewModel(await requestJson<AdminRoleDto>(`/api/v1/admin/settings/roles/${encodeURIComponent(roleId)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ roleStatus }),
    }));
  },
  async delete(roleId: string) {
    await requestJson<{ deleted: true }>(`/api/v1/admin/settings/roles/${encodeURIComponent(roleId)}`, {
      method: 'DELETE',
    });
  },
};

export function getSafeAdminRbacErrorMessage(error: unknown, fallback = '角色权限加载失败，请稍后重试') {
  if (error instanceof AdminRbacApiError && error.status === 401) {
    return '请重新登录';
  }

  if (error instanceof AdminRbacApiError && error.status === 403) {
    return '你没有角色管理权限';
  }

  if (error instanceof AdminRbacApiError) {
    return error.message;
  }

  return fallback;
}

export const adminRbacPermissionSummary = adminRbacPermissionOptions.length;
