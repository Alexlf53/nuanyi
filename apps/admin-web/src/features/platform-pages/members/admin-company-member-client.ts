'use client';

import type { CompanyMemberTierCode, MemberTierOptionDto, MemberTierOptionsResponseDto } from '@nuanyi/shared-kernel';
import {
  ADMIN_SESSION_ACCOUNT_HEADER,
  getAdminSessionAccountId,
  requestAdminJson,
} from '../shared/admin-api-client';

type AdminCompanyMemberTierDto = {
  code: CompanyMemberTierCode;
  name: string;
};

type AdminCompanyMemberListItemDto = {
  companyId: string;
  companyName: string;
  companyShortName: string;
  unifiedSocialCreditCode: string;
  currentTier: AdminCompanyMemberTierDto;
  latestUpdatedAt: string;
};

type AdminCompanyMemberChangeLogDto = {
  logId: string;
  operatorName: string;
  operatorAccountId: string;
  operatedAt: string;
  fromTier: AdminCompanyMemberTierDto;
  toTier: AdminCompanyMemberTierDto;
};

type PaginationDto = {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
};

type PageResponseDto<T> = {
  items: T[];
  pagination: PaginationDto;
};

export type CompanyMemberListQuery = {
  page?: number;
  pageSize?: number;
  keyword?: string;
};

export type CompanyMemberListItem = {
  key: string;
  companyName: string;
  companyShortName: string;
  unifiedSocialCreditCode: string;
  currentTier: AdminCompanyMemberTierDto;
  latestUpdatedAt: string;
};

export type CompanyMemberListViewModel = {
  items: CompanyMemberListItem[];
  pagination: PaginationDto;
};

export type CompanyMemberTierChangeLog = {
  key: string;
  operatorName: string;
  operatorAccountId: string;
  operatedAt: string;
  fromTier: AdminCompanyMemberTierDto;
  toTier: AdminCompanyMemberTierDto;
};

export type CompanyMemberTierChangeLogList = {
  items: CompanyMemberTierChangeLog[];
  pagination: PaginationDto;
};

export class AdminCompanyMemberApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'AdminCompanyMemberApiError';
  }
}

export const adminCompanyMemberEndpoints = {
  list: 'GET /api/v1/admin/company-members',
  updateTier: 'PATCH /api/v1/admin/company-members/:companyId/tier',
  logs: 'GET /api/v1/admin/company-members/:companyId/tier-change-logs',
  tierOptions: 'GET /api/v1/admin/member-tiers',
} as const;

function createHeaders() {
  return {
    [ADMIN_SESSION_ACCOUNT_HEADER]: getAdminSessionAccountId(),
  };
}

function requestCompanyMemberJson<T>(
  path: string,
  init?: RequestInit,
  invalidEnvelopeMessage = '企业会员接口响应格式错误',
) {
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
    createError: (message, status) => new AdminCompanyMemberApiError(message, status),
  });
}

function buildListPath(query: CompanyMemberListQuery) {
  const params = new URLSearchParams();
  params.set('page', String(query.page ?? 1));
  params.set('pageSize', String(query.pageSize ?? 20));

  if (query.keyword?.trim()) {
    params.set('keyword', query.keyword.trim());
  }

  return `/api/v1/admin/company-members?${params.toString()}`;
}

function buildLogsPath(companyId: string, page: number, pageSize: number) {
  const params = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
  });
  return `/api/v1/admin/company-members/${encodeURIComponent(companyId)}/tier-change-logs?${params.toString()}`;
}

function isTier(value: AdminCompanyMemberTierDto) {
  return typeof value.code === 'string' && typeof value.name === 'string';
}

function isPagination(value: PaginationDto) {
  return (
    typeof value.page === 'number'
    && typeof value.pageSize === 'number'
    && typeof value.totalItems === 'number'
    && typeof value.totalPages === 'number'
  );
}

function toCompanyMemberListItem(item: AdminCompanyMemberListItemDto): CompanyMemberListItem {
  if (
    typeof item.companyId !== 'string'
    || typeof item.companyName !== 'string'
    || typeof item.companyShortName !== 'string'
    || typeof item.unifiedSocialCreditCode !== 'string'
    || !isTier(item.currentTier)
    || typeof item.latestUpdatedAt !== 'string'
  ) {
    throw new AdminCompanyMemberApiError('企业会员列表接口响应格式错误', 502);
  }

  return {
    key: item.companyId,
    companyName: item.companyName,
    companyShortName: item.companyShortName,
    unifiedSocialCreditCode: item.unifiedSocialCreditCode,
    currentTier: item.currentTier,
    latestUpdatedAt: item.latestUpdatedAt,
  };
}

function toTierChangeLog(item: AdminCompanyMemberChangeLogDto): CompanyMemberTierChangeLog {
  if (
    typeof item.logId !== 'string'
    || typeof item.operatorName !== 'string'
    || typeof item.operatorAccountId !== 'string'
    || typeof item.operatedAt !== 'string'
    || !isTier(item.fromTier)
    || !isTier(item.toTier)
  ) {
    throw new AdminCompanyMemberApiError('企业会员变更记录接口响应格式错误', 502);
  }

  return {
    key: item.logId,
    operatorName: item.operatorName,
    operatorAccountId: item.operatorAccountId,
    operatedAt: item.operatedAt,
    fromTier: item.fromTier,
    toTier: item.toTier,
  };
}

export async function fetchCompanyMembers(query: CompanyMemberListQuery = {}): Promise<CompanyMemberListViewModel> {
  const data = await requestCompanyMemberJson<PageResponseDto<AdminCompanyMemberListItemDto>>(
    buildListPath(query),
    undefined,
    '企业会员列表接口响应格式错误',
  );

  if (!Array.isArray(data.items) || !isPagination(data.pagination)) {
    throw new AdminCompanyMemberApiError('企业会员列表接口响应格式错误', 502);
  }

  return {
    items: data.items.map(toCompanyMemberListItem),
    pagination: data.pagination,
  };
}

export async function updateCompanyMemberTier(companyId: string, tierCode: CompanyMemberTierCode) {
  return toCompanyMemberListItem(await requestCompanyMemberJson<AdminCompanyMemberListItemDto>(
    `/api/v1/admin/company-members/${encodeURIComponent(companyId)}/tier`,
    {
      method: 'PATCH',
      body: JSON.stringify({ tierCode }),
    },
    '企业会员等级保存接口响应格式错误',
  ));
}

export async function fetchCompanyMemberTierChangeLogs(
  companyId: string,
  page = 1,
  pageSize = 10,
): Promise<CompanyMemberTierChangeLogList> {
  const data = await requestCompanyMemberJson<PageResponseDto<AdminCompanyMemberChangeLogDto>>(
    buildLogsPath(companyId, page, pageSize),
    undefined,
    '企业会员变更记录接口响应格式错误',
  );

  if (!Array.isArray(data.items) || !isPagination(data.pagination)) {
    throw new AdminCompanyMemberApiError('企业会员变更记录接口响应格式错误', 502);
  }

  return {
    items: data.items.map(toTierChangeLog),
    pagination: data.pagination,
  };
}

export async function fetchCompanyMemberTierOptions(): Promise<MemberTierOptionDto<CompanyMemberTierCode>[]> {
  const data = await requestCompanyMemberJson<MemberTierOptionsResponseDto>(
    '/api/v1/admin/member-tiers',
    undefined,
    '会员等级配置接口响应格式错误',
  );

  if (!Array.isArray(data.companyMemberTiers)) {
    throw new AdminCompanyMemberApiError('会员等级配置接口响应格式错误', 502);
  }

  return data.companyMemberTiers.filter((item: MemberTierOptionDto<CompanyMemberTierCode>) => item.enabled);
}

export function getSafeAdminCompanyMemberErrorMessage(
  error: unknown,
  action: 'list' | 'tiers' | 'update' | 'logs' = 'list',
) {
  if (error instanceof AdminCompanyMemberApiError && error.status === 401) {
    return '登录已失效，请重新登录';
  }

  if (error instanceof AdminCompanyMemberApiError && error.status === 403) {
    return '你没有企业会员管理权限';
  }

  if (error instanceof AdminCompanyMemberApiError && error.status === 404) {
    return action === 'logs' ? '企业会员变更记录不存在或已被删除' : '企业会员不存在或已被删除';
  }

  if (error instanceof AdminCompanyMemberApiError && error.status === 400) {
    return error.message;
  }

  if (error instanceof AdminCompanyMemberApiError && error.status >= 500) {
    if (action === 'tiers') return '会员等级配置加载失败，请稍后重试。';
    if (action === 'update') return '企业会员等级保存失败，请稍后重试。';
    if (action === 'logs') return '企业会员变更记录加载失败，请稍后重试。';
    return '企业会员列表加载失败，请稍后重试。';
  }

  if (action === 'tiers') return '会员等级配置加载失败，请稍后重试。';
  if (action === 'update') return '企业会员等级保存失败，请稍后重试。';
  if (action === 'logs') return '企业会员变更记录加载失败，请稍后重试。';
  return '企业会员列表加载失败，请稍后重试。';
}
