'use client';

import { requestAdminJson } from '../shared/admin-api-client';

type AccountRoleDto = {
  roleId: string;
  roleName: string;
  roleStatus: 'active' | 'disabled';
  protected: boolean;
};

type AccountDto = {
  accountId: string;
  name: string;
  phone: string;
  status: 'active' | 'disabled';
  roles: AccountRoleDto[];
};

type AccountListDto = {
  items: AccountDto[];
  pagination: AccountPagination;
};

type RoleDto = {
  roleId: string;
  roleName: string;
  roleStatus: 'active' | 'disabled';
};

export type AccountPagination = {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
};

export type AccountListItem = AccountDto & { key: string };
export type AccountListQuery = { page: number; pageSize: number };
export type AccountRoleOption = RoleDto;
export type AccountCreatePayload = { name: string; phone: string; roleId: string };

export class AdminAccountApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = 'AdminAccountApiError';
  }
}

const endpoint = '/api/v1/admin/settings/accounts';

function requestAccountJson<T>(path: string, init?: RequestInit, invalidEnvelopeMessage = '平台账号接口响应格式错误') {
  return requestAdminJson<T>(path, {
    init,
    includeAdminSessionHeader: true,
    invalidEnvelopeMessage,
    createError: (message, status) => new AdminAccountApiError(message, status),
  });
}

function buildListPath(query: AccountListQuery) {
  const params = new URLSearchParams();
  params.set('page', String(query.page));
  params.set('pageSize', String(query.pageSize));
  return `${endpoint}?${params.toString()}`;
}

function toAccount(item: AccountDto): AccountListItem {
  return { ...item, key: item.accountId };
}

function toAccountList(data: AccountListDto) {
  if (!Array.isArray(data.items) || !data.pagination) {
    throw new AdminAccountApiError('平台账号列表接口响应格式错误', 502);
  }

  return { items: data.items.map(toAccount), pagination: data.pagination };
}

export async function fetchAdminAccounts(query: AccountListQuery) {
  return toAccountList(await requestAccountJson<AccountListDto>(
    buildListPath(query),
    undefined,
    '平台账号列表接口响应格式错误',
  ));
}

export async function createAdminAccount(payload: AccountCreatePayload) {
  return toAccount(await requestAccountJson<AccountDto>(endpoint, {
    method: 'POST',
    body: JSON.stringify(payload),
  }, '新增账号接口响应格式错误'));
}

export async function updateAdminAccountStatus(accountId: string, status: 'active' | 'disabled') {
  return toAccount(await requestAccountJson<AccountDto>(`${endpoint}/${encodeURIComponent(accountId)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  }, '账号状态接口响应格式错误'));
}

export async function fetchAdminAccountRoles(accountId: string) {
  const data = await requestAccountJson<{ items: AccountRoleDto[] }>(
    `${endpoint}/${encodeURIComponent(accountId)}/roles`,
    undefined,
    '账号角色接口响应格式错误',
  );
  if (!Array.isArray(data.items)) throw new AdminAccountApiError('账号角色接口响应格式错误', 502);
  return data.items;
}

export async function replaceAdminAccountRoles(accountId: string, roleIds: string[]) {
  return toAccount(await requestAccountJson<AccountDto>(`${endpoint}/${encodeURIComponent(accountId)}/roles`, {
    method: 'PUT',
    body: JSON.stringify({ roleIds }),
  }, '账号角色保存接口响应格式错误'));
}

export async function fetchAdminAccountRoleOptions() {
  const data = await requestAccountJson<{ items: RoleDto[] }>('/api/v1/admin/settings/roles', undefined, '角色选项接口响应格式错误');
  if (!Array.isArray(data.items)) throw new AdminAccountApiError('角色选项接口响应格式错误', 502);
  return data.items;
}

export function getAdminAccountErrorMessage(error: unknown, action: 'list' | 'write' | 'roles' = 'list') {
  if (error instanceof AdminAccountApiError && error.status === 401) return '登录状态已失效，请重新登录';
  if (error instanceof AdminAccountApiError && error.status === 403) return '你没有平台账号管理权限';
  if (error instanceof AdminAccountApiError && error.status >= 500) {
    return action === 'list' ? '平台账号列表加载失败，请稍后重试' : '平台账号操作失败，请稍后重试';
  }
  if (error instanceof AdminAccountApiError) return error.message;
  return action === 'list' ? '平台账号列表加载失败，请稍后重试' : '平台账号操作失败，请稍后重试';
}
