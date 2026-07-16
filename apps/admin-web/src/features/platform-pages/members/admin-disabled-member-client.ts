'use client';

import {
  ADMIN_SESSION_ACCOUNT_HEADER,
  getAdminSessionAccountId,
  requestAdminJson,
} from '../shared/admin-api-client';

export type DisabledMemberTierCode = 'normal' | 'vip' | 'svip';

export type MemberTierOptionDto<TCode extends string = string> = {
  code: TCode;
  name: string;
  sortOrder: number;
  enabled: boolean;
};

type MemberTierOptionsResponseDto = {
  disabledMemberTiers: MemberTierOptionDto<DisabledMemberTierCode>[];
};

type AdminDisabledMemberTierDto = {
  code: DisabledMemberTierCode;
  name: string;
};

type AdminDisabledMemberListItemDto = {
  userId: string;
  name: string;
  disabilityType: string;
  disabilityLevel: string | null;
  certificateNumber: string;
  currentTier: AdminDisabledMemberTierDto;
  latestUpdatedAt: string;
};

type AdminDisabledMemberChangeLogDto = {
  logId: string;
  operatorName: string;
  operatorAccountId: string;
  operatedAt: string;
  fromTier: AdminDisabledMemberTierDto;
  toTier: AdminDisabledMemberTierDto;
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

export type DisabledMemberListItem = {
  key: string;
  name: string;
  disabilityType: string;
  disabilityLevel: string;
  certificateNumber: string;
  currentTier: AdminDisabledMemberTierDto;
  latestUpdatedAt: string;
};

export type DisabledMemberListViewModel = {
  items: DisabledMemberListItem[];
  pagination: PaginationDto;
};

export type DisabledMemberTierChangeLog = {
  key: string;
  operatorName: string;
  operatorAccountId: string;
  operatedAt: string;
  fromTier: AdminDisabledMemberTierDto;
  toTier: AdminDisabledMemberTierDto;
};

export type DisabledMemberTierChangeLogList = {
  items: DisabledMemberTierChangeLog[];
  pagination: PaginationDto;
};

export class AdminDisabledMemberApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'AdminDisabledMemberApiError';
  }
}

export const adminDisabledMemberEndpoints = {
  list: 'GET /api/v1/admin/disabled-members',
  updateTier: 'PATCH /api/v1/admin/disabled-members/:userId/tier',
  logs: 'GET /api/v1/admin/disabled-members/:userId/tier-change-logs',
  tierOptions: 'GET /api/v1/admin/member-tiers',
} as const;

function requestDisabledMemberJson<T>(
  path: string,
  init?: RequestInit,
  invalidEnvelopeMessage = '残疾人会员接口响应格式错误',
) {
  return requestAdminJson<T>(path, {
    init: {
      ...init,
      headers: {
        [ADMIN_SESSION_ACCOUNT_HEADER]: getAdminSessionAccountId(),
        ...init?.headers,
      },
    },
    includeAdminSessionHeader: true,
    invalidEnvelopeMessage,
    createError: (message, status) => new AdminDisabledMemberApiError(message, status),
  });
}

function isTier(value: AdminDisabledMemberTierDto) {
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

function toDisabledMemberListItem(item: AdminDisabledMemberListItemDto): DisabledMemberListItem {
  if (
    typeof item.userId !== 'string'
    || typeof item.name !== 'string'
    || typeof item.disabilityType !== 'string'
    || (item.disabilityLevel !== null && typeof item.disabilityLevel !== 'string')
    || typeof item.certificateNumber !== 'string'
    || !isTier(item.currentTier)
    || typeof item.latestUpdatedAt !== 'string'
  ) {
    throw new AdminDisabledMemberApiError('残疾人会员列表接口响应格式错误', 502);
  }

  return {
    key: item.userId,
    name: item.name,
    disabilityType: item.disabilityType,
    disabilityLevel: item.disabilityLevel ?? '-',
    certificateNumber: item.certificateNumber,
    currentTier: item.currentTier,
    latestUpdatedAt: item.latestUpdatedAt,
  };
}

function toTierChangeLog(item: AdminDisabledMemberChangeLogDto): DisabledMemberTierChangeLog {
  if (
    typeof item.logId !== 'string'
    || typeof item.operatorName !== 'string'
    || typeof item.operatorAccountId !== 'string'
    || typeof item.operatedAt !== 'string'
    || !isTier(item.fromTier)
    || !isTier(item.toTier)
  ) {
    throw new AdminDisabledMemberApiError('残疾人会员变更记录接口响应格式错误', 502);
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

function buildListPath(page: number, pageSize: number) {
  const params = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
  });
  return `/api/v1/admin/disabled-members?${params.toString()}`;
}

function buildLogsPath(userId: string, page: number, pageSize: number) {
  const params = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
  });
  return `/api/v1/admin/disabled-members/${encodeURIComponent(userId)}/tier-change-logs?${params.toString()}`;
}

export async function fetchDisabledMembers(page = 1, pageSize = 20): Promise<DisabledMemberListViewModel> {
  const data = await requestDisabledMemberJson<PageResponseDto<AdminDisabledMemberListItemDto>>(
    buildListPath(page, pageSize),
    undefined,
    '残疾人会员列表接口响应格式错误',
  );

  if (!Array.isArray(data.items) || !isPagination(data.pagination)) {
    throw new AdminDisabledMemberApiError('残疾人会员列表接口响应格式错误', 502);
  }

  return {
    items: data.items.map(toDisabledMemberListItem),
    pagination: data.pagination,
  };
}

export async function updateDisabledMemberTier(userId: string, tierCode: DisabledMemberTierCode) {
  return toDisabledMemberListItem(await requestDisabledMemberJson<AdminDisabledMemberListItemDto>(
    `/api/v1/admin/disabled-members/${encodeURIComponent(userId)}/tier`,
    {
      method: 'PATCH',
      body: JSON.stringify({ tierCode }),
    },
    '残疾人会员等级保存接口响应格式错误',
  ));
}

export async function fetchDisabledMemberTierChangeLogs(userId: string, page = 1, pageSize = 10) {
  const data = await requestDisabledMemberJson<PageResponseDto<AdminDisabledMemberChangeLogDto>>(
    buildLogsPath(userId, page, pageSize),
    undefined,
    '残疾人会员变更记录接口响应格式错误',
  );

  if (!Array.isArray(data.items) || !isPagination(data.pagination)) {
    throw new AdminDisabledMemberApiError('残疾人会员变更记录接口响应格式错误', 502);
  }

  return {
    items: data.items.map(toTierChangeLog),
    pagination: data.pagination,
  } satisfies DisabledMemberTierChangeLogList;
}

export async function fetchDisabledMemberTierOptions(): Promise<MemberTierOptionDto<DisabledMemberTierCode>[]> {
  const data = await requestDisabledMemberJson<MemberTierOptionsResponseDto>(
    '/api/v1/admin/member-tiers',
    undefined,
    '会员等级配置接口响应格式错误',
  );

  if (!Array.isArray(data.disabledMemberTiers)) {
    throw new AdminDisabledMemberApiError('会员等级配置接口响应格式错误', 502);
  }

  return data.disabledMemberTiers.filter((item: MemberTierOptionDto<DisabledMemberTierCode>) => item.enabled);
}

export function getSafeAdminDisabledMemberErrorMessage(
  error: unknown,
  action: 'list' | 'tiers' | 'update' | 'logs' = 'list',
) {
  if (error instanceof AdminDisabledMemberApiError && error.status === 401) {
    return '登录已失效，请重新登录';
  }

  if (error instanceof AdminDisabledMemberApiError && error.status === 403) {
    return '你没有残疾人会员管理权限';
  }

  if (error instanceof AdminDisabledMemberApiError && error.status === 404) {
    return action === 'logs' ? '残疾人会员变更记录不存在或已被删除' : '残疾人会员不存在或已被删除';
  }

  if (error instanceof AdminDisabledMemberApiError && error.status === 400) {
    return error.message;
  }

  if (action === 'tiers') return '会员等级配置加载失败，请稍后重试。';
  if (action === 'update') return '残疾人会员等级保存失败，请稍后重试。';
  if (action === 'logs') return '残疾人会员变更记录加载失败，请稍后重试。';
  return '残疾人会员列表加载失败，请稍后重试。';
}
