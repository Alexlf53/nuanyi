'use client';

import { PlatformPermissionCode, platformPermissionDefinitions } from '@nuanyi/shared-kernel';
import { requestAdminJson } from '../shared/admin-api-client';

export type AdminRoleViewModel = {
  key: string;
  role: string;
  users: number;
  scope: string;
  permissionCodes: PlatformPermissionCode[];
  updatedAt: string;
};

export type AdminRoleDetailViewModel = AdminRoleViewModel;

export type AdminRoleSavePayload = {
  roleId: string;
  permissionCodes: PlatformPermissionCode[];
};

type AdminRoleDto = {
  roleId: string;
  roleName: string;
  memberCount?: number;
  scopeLabel?: string;
  permissionCodes?: PlatformPermissionCode[];
  updatedAtLabel?: string;
};

type AdminRoleListResponse = {
  items: AdminRoleDto[];
};

export class AdminRbacApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'AdminRbacApiError';
  }
}

export const ADMIN_RBAC_API_SOURCE =
  process.env.NEXT_PUBLIC_ADMIN_RBAC_API_SOURCE === 'mock' ? 'mock' : 'api';

export const adminRbacEndpoints = {
  list: 'GET /api/v1/admin/settings/roles',
  detail: 'GET /api/v1/admin/settings/roles/:roleId',
  save: 'PUT /api/v1/admin/settings/roles/:roleId',
} as const;

function toRoleViewModel(role: AdminRoleDto): AdminRoleViewModel {
  return {
    key: role.roleId,
    role: role.roleName,
    users: role.memberCount ?? 0,
    scope: role.scopeLabel ?? '未配置',
    permissionCodes: role.permissionCodes ?? [],
    updatedAt: role.updatedAtLabel ?? '-',
  };
}

function requestJson<T>(path: string, init?: RequestInit) {
  return requestAdminJson<T>(path, {
    init,
    includeAdminSessionHeader: true,
    invalidEnvelopeMessage: '角色权限接口响应格式错误',
    createError: (message, status) => new AdminRbacApiError(message, status),
  });
}

const mockRoles: AdminRoleViewModel[] = [
  {
    key: 'p-1',
    role: '平台管理员',
    users: 3,
    scope: '全局管理',
    permissionCodes: Object.values(PlatformPermissionCode),
    updatedAt: '今天 10:12',
  },
  {
    key: 'p-2',
    role: '审核主管',
    users: 6,
    scope: '审核中心',
    permissionCodes: [PlatformPermissionCode.DashboardRead, PlatformPermissionCode.AuditRead, PlatformPermissionCode.AuditReview],
    updatedAt: '昨天 18:20',
  },
  {
    key: 'p-3',
    role: '运营客服',
    users: 18,
    scope: '线索管理',
    permissionCodes: [
      PlatformPermissionCode.DashboardRead,
      PlatformPermissionCode.LeadRead,
      PlatformPermissionCode.LeadAssign,
      PlatformPermissionCode.LeadFollow,
      PlatformPermissionCode.ApplicationOverrideStatus,
    ],
    updatedAt: '周三 16:45',
  },
];

const adminRbacRealClient = {
  async list() {
    try {
      const data = await requestJson<AdminRoleListResponse | AdminRoleDto[]>('/api/v1/admin/settings/roles');
      const items = Array.isArray(data) ? data : data.items;
      if (!Array.isArray(items)) {
        throw new AdminRbacApiError('角色列表接口响应格式错误', 502);
      }
      return items.map(toRoleViewModel);
    } catch (error) {
      if (error instanceof AdminRbacApiError && (error.status === 404 || error.status === 501)) {
        return mockRoles;
      }
      throw error;
    }
  },
  async detail(roleId: string) {
    try {
      const data = await requestJson<AdminRoleDto>(`/api/v1/admin/settings/roles/${encodeURIComponent(roleId)}`);
      return toRoleViewModel(data);
    } catch (error) {
      if (error instanceof AdminRbacApiError && (error.status === 404 || error.status === 501)) {
        const role = mockRoles.find((item) => item.key === roleId);
        if (role) {
          return role;
        }
      }
      throw error;
    }
  },
  async save(payload: AdminRoleSavePayload) {
    const data = await requestJson<AdminRoleDto>(`/api/v1/admin/settings/roles/${encodeURIComponent(payload.roleId)}`, {
      method: 'PUT',
      body: JSON.stringify({ permissionCodes: payload.permissionCodes }),
    });
    return toRoleViewModel(data);
  },
};

const adminRbacMockClient = {
  async list() {
    return mockRoles;
  },
  async detail(roleId: string) {
    const role = mockRoles.find((item) => item.key === roleId);
    if (!role) {
      throw new AdminRbacApiError('未找到角色', 404);
    }
    return role;
  },
  async save() {
    throw new AdminRbacApiError('角色保存接口准备中，请等待 API 接入', 501);
  },
};

export const adminRbacClient =
  ADMIN_RBAC_API_SOURCE === 'api' ? adminRbacRealClient : adminRbacMockClient;

export function getSafeAdminRbacErrorMessage(error: unknown, fallback = '角色权限加载失败，请稍后重试') {
  if (error instanceof AdminRbacApiError && error.status === 401) {
    return '请重新登录';
  }

  return fallback;
}

export const adminRbacPermissionSummary = Object.values(platformPermissionDefinitions).length;
