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
} as const;

function createHeaders() {
  return {
    [ADMIN_SESSION_ACCOUNT_HEADER]: getAdminSessionAccountId(),
    [ADMIN_SESSION_ROLE_HEADER]: getAdminSessionRoleCode(),
  };
}

function toAccountListItem(account: AdminAccountDto): AdminAccountListItem {
  if (
    typeof account.accountId !== 'string' ||
    typeof account.name !== 'string' ||
    typeof account.phone !== 'string' ||
    (account.status !== 'active' && account.status !== 'disabled') ||
    !Array.isArray(account.roles) ||
    !account.roles.every((role) => (
      typeof role.roleId === 'string' &&
      typeof role.roleName === 'string' &&
      (role.roleStatus === 'active' || role.roleStatus === 'disabled') &&
      typeof role.protected === 'boolean'
    ))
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

function toAccountListViewModel(data: AdminAccountListDto): AdminAccountListViewModel {
  if (!Array.isArray(data.items)) {
    throw new AdminAccountApiError('平台账号列表接口响应格式错误', 502);
  }

  return {
    items: data.items.map(toAccountListItem),
    total: data.items.length,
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

export async function fetchAdminAccountList() {
  return toAccountListViewModel(await requestAccountJson<AdminAccountListDto>(
    '/api/v1/admin/settings/accounts',
    undefined,
    '平台账号列表接口响应格式错误',
  ));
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

export function getSafeAdminAccountErrorMessage(error: unknown, action: 'list' | 'create' | 'status' = 'list') {
  if (error instanceof AdminAccountApiError && error.status === 401) {
    return '登录已失效，请重新登录';
  }

  if (error instanceof AdminAccountApiError && error.status === 403) {
    return '你没有平台账号管理权限';
  }

  if (error instanceof AdminAccountApiError && error.status >= 500) {
    return action === 'list' ? '平台账号列表加载失败，请稍后重试。' : '平台账号操作失败，请稍后重试。';
  }

  if (error instanceof AdminAccountApiError) {
    return error.message;
  }

  return action === 'list' ? '平台账号列表加载失败，请稍后重试。' : '平台账号操作失败，请稍后重试。';
}
