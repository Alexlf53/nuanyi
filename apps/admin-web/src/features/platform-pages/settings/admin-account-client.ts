'use client';

import {
  ADMIN_SESSION_ACCOUNT_HEADER,
  ADMIN_SESSION_ROLE_HEADER,
  getAdminSessionAccountId,
  getAdminSessionRoleCode,
  requestAdminJson,
} from '../shared/admin-api-client';

type AdminAccountDto = {
  accountId: string;
  name: string;
  phone: string;
  status: 'active' | 'disabled';
  roles: AdminAccountRoleDto[];
  roleCode?: string;
};

type AdminAccountRoleDto = {
  roleId: string;
  roleName: string;
  roleStatus: 'active' | 'disabled';
  protected: boolean;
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

type AdminAccountListDto = {
  items: AdminAccountDto[];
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
} as const;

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
    throw new AdminAccountApiError('平台账号列表接口响应格式错误', 502);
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

export async function fetchAdminAccountList() {
  const data = await requestAdminJson<AdminAccountListDto>('/api/v1/admin/settings/accounts', {
    init: {
      headers: {
        [ADMIN_SESSION_ACCOUNT_HEADER]: getAdminSessionAccountId(),
        [ADMIN_SESSION_ROLE_HEADER]: getAdminSessionRoleCode(),
      },
    },
    includeAdminSessionHeader: true,
    invalidEnvelopeMessage: '平台账号列表接口响应格式错误',
    createError: (message, status) => new AdminAccountApiError(message, status),
  });

  return toAccountListViewModel(data);
}

export function getSafeAdminAccountErrorMessage(error: unknown) {
  if (error instanceof AdminAccountApiError && error.status === 401) {
    return '请重新登录';
  }

  if (error instanceof AdminAccountApiError && error.status === 403) {
    return '你没有查看平台账号的权限';
  }

  return '平台账号列表加载失败，请稍后重试。';
}
