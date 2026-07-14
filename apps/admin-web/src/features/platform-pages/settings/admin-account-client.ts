'use client';

import {
  ADMIN_SESSION_ACCOUNT_HEADER,
  ADMIN_SESSION_ROLE_HEADER,
  getAdminSessionAccountId,
  getAdminSessionRoleCode,
  requestAdminJson,
} from '../shared/admin-api-client';

type AdminAccountRoleDto = {
  roleId: string;
  roleName: string;
  roleStatus: 'active' | 'disabled';
  protected: boolean;
};

type AdminAccountDto = {
  accountId: string;
  name: string;
  phone: string;
  status: 'active' | 'disabled';
  roles: AdminAccountRoleDto[];
  roleCode?: string;
};

type AdminAccountListDto = {
  items: AdminAccountDto[];
};

type AdminAccountRoleListDto = {
  items: AdminAccountRoleDto[];
};

type AdminRoleDto = {
  roleId: string;
  roleName: string;
  roleStatus: 'active' | 'disabled';
  protected: boolean;
  memberCount: number;
  scopeLabel: string;
  permissionCodes: string[];
  updatedAtLabel: string;
};

type AdminRoleListDto = {
  items: AdminRoleDto[];
};

export type AdminAccountListItem = {
  key: string;
  name: string;
  phone: string;
  status: 'active' | 'disabled';
  roles: AdminAccountRoleDto[];
  roleCode?: string;
};

export type AdminAccountListViewModel = {
  items: AdminAccountListItem[];
  total: number;
};

export type AdminAccountCreatePayload = {
  name: string;
  phone: string;
  roleId: string;
};

export type AdminAccountRoleOption = {
  roleId: string;
  roleName: string;
  roleStatus: 'active' | 'disabled';
};

export class AdminAccountApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'AdminAccountApiError';
  }
}

export const adminAccountEndpoints = {
  list: 'GET /api/v1/admin/settings/accounts',
  create: 'POST /api/v1/admin/settings/accounts',
  updateStatus: 'PATCH /api/v1/admin/settings/accounts/:accountId/status',
  listRoles: 'GET /api/v1/admin/settings/accounts/:accountId/roles',
  replaceRoles: 'PUT /api/v1/admin/settings/accounts/:accountId/roles',
} as const;

function createHeaders() {
  return {
    [ADMIN_SESSION_ACCOUNT_HEADER]: getAdminSessionAccountId(),
    [ADMIN_SESSION_ROLE_HEADER]: getAdminSessionRoleCode(),
  };
}

function requestAccountJson<T>(path: string, init?: RequestInit, invalidEnvelopeMessage = '平台账号接口响应格式错误') {
  return requestAdminJson<T>(path, {
    init: {
      ...init,
      headers: {
        ...createHeaders(),
        ...init?.headers,
      },
    },
    includeAdminSessionHeader: true,
    invalidEnvelopeMessage,
    createError: (message, status) => new AdminAccountApiError(message, status),
  });
}

function isRole(role: AdminAccountRoleDto) {
  return (
    typeof role.roleId === 'string' &&
    typeof role.roleName === 'string' &&
    (role.roleStatus === 'active' || role.roleStatus === 'disabled') &&
    typeof role.protected === 'boolean'
  );
}

function toAccountListItem(account: AdminAccountDto): AdminAccountListItem {
  if (
    typeof account.accountId !== 'string' ||
    typeof account.name !== 'string' ||
    typeof account.phone !== 'string' ||
    (account.status !== 'active' && account.status !== 'disabled') ||
    !Array.isArray(account.roles) ||
    !account.roles.every(isRole)
  ) {
    throw new AdminAccountApiError('平台账号接口响应格式错误', 502);
  }

  return {
    key: account.accountId,
    name: account.name,
    phone: account.phone,
    status: account.status,
    roles: account.roles,
    roleCode: account.roleCode,
  };
}

function toRoleOption(role: AdminRoleDto): AdminAccountRoleOption {
  if (
    typeof role.roleId !== 'string' ||
    typeof role.roleName !== 'string' ||
    (role.roleStatus !== 'active' && role.roleStatus !== 'disabled')
  ) {
    throw new AdminAccountApiError('角色选项接口响应格式错误', 502);
  }

  return {
    roleId: role.roleId,
    roleName: role.roleName,
    roleStatus: role.roleStatus,
  };
}

export async function fetchAdminAccountList() {
  const data = await requestAccountJson<AdminAccountListDto>(
    '/api/v1/admin/settings/accounts',
    undefined,
    '平台账号列表接口响应格式错误',
  );

  if (!Array.isArray(data.items)) {
    throw new AdminAccountApiError('平台账号列表接口响应格式错误', 502);
  }

  return {
    items: data.items.map(toAccountListItem),
    total: data.items.length,
  } satisfies AdminAccountListViewModel;
}

export async function createAdminAccount(payload: AdminAccountCreatePayload) {
  return toAccountListItem(await requestAccountJson<AdminAccountDto>(
    '/api/v1/admin/settings/accounts',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    '新增账号接口响应格式错误',
  ));
}

export async function updateAdminAccountStatus(accountId: string, status: 'active' | 'disabled') {
  return toAccountListItem(await requestAccountJson<AdminAccountDto>(
    `/api/v1/admin/settings/accounts/${encodeURIComponent(accountId)}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    },
    '账号状态接口响应格式错误',
  ));
}

export async function fetchAdminAccountRoles(accountId: string) {
  const data = await requestAccountJson<AdminAccountRoleListDto>(
    `/api/v1/admin/settings/accounts/${encodeURIComponent(accountId)}/roles`,
    undefined,
    '账号角色接口响应格式错误',
  );

  if (!Array.isArray(data.items) || !data.items.every(isRole)) {
    throw new AdminAccountApiError('账号角色接口响应格式错误', 502);
  }

  return data.items;
}

export async function replaceAdminAccountRoles(accountId: string, roleIds: string[]) {
  return toAccountListItem(await requestAccountJson<AdminAccountDto>(
    `/api/v1/admin/settings/accounts/${encodeURIComponent(accountId)}/roles`,
    {
      method: 'PUT',
      body: JSON.stringify({ roleIds }),
    },
    '账号角色保存接口响应格式错误',
  ));
}

export async function fetchAdminRoleOptions() {
  const data = await requestAccountJson<AdminRoleListDto>(
    '/api/v1/admin/settings/roles',
    undefined,
    '角色选项接口响应格式错误',
  );

  if (!Array.isArray(data.items)) {
    throw new AdminAccountApiError('角色选项接口响应格式错误', 502);
  }

  return data.items.map(toRoleOption);
}

export function getSafeAdminAccountErrorMessage(
  error: unknown,
  action: 'list' | 'create' | 'status' | 'roles_read' | 'roles_save' = 'list',
) {
  if (error instanceof AdminAccountApiError && error.status === 401) {
    return '登录已失效，请重新登录';
  }

  if (error instanceof AdminAccountApiError && error.status === 403) {
    return action === 'roles_read' || action === 'roles_save' ? '你没有账号角色管理权限' : '你没有平台账号管理权限';
  }

  if (error instanceof AdminAccountApiError && error.status === 404) {
    return action === 'roles_save' ? '角色不存在或已被删除' : '账号不存在或已被删除';
  }

  if (error instanceof AdminAccountApiError && error.status === 409) {
    return action === 'roles_save' ? '停用角色不允许绑定' : error.message;
  }

  if (error instanceof AdminAccountApiError && error.status >= 500) {
    if (action === 'roles_read') return '账号角色读取失败，请稍后重试。';
    if (action === 'roles_save') return '账号角色保存失败，请稍后重试。';
    return action === 'list' ? '平台账号列表加载失败，请稍后重试。' : '平台账号操作失败，请稍后重试。';
  }

  if (error instanceof AdminAccountApiError) {
    return error.message;
  }

  if (action === 'roles_read') return '账号角色读取失败，请稍后重试。';
  if (action === 'roles_save') return '账号角色保存失败，请稍后重试。';
  return action === 'list' ? '平台账号列表加载失败，请稍后重试。' : '平台账号操作失败，请稍后重试。';
}
