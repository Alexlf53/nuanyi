'use client';

import type { SystemConfigModule, SystemConfigReadDto, SystemConfigWriteDto } from '@nuanyi/shared-kernel';
import { requestAdminJson } from '../shared/admin-api-client';

export type SystemConfigPagination = { page: number; pageSize: number; totalItems: number; totalPages: number };
export type SystemConfigList = { items: SystemConfigReadDto[]; pagination: SystemConfigPagination };
export type SystemConfigQuery = { page?: number; pageSize?: number; module?: SystemConfigModule };

export class SystemConfigApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = 'SystemConfigApiError';
  }
}

function requestSystemConfigJson<T>(path: string, init?: RequestInit, invalidEnvelopeMessage = '系统配置接口响应格式错误') {
  return requestAdminJson<T>(path, {
    basePath: '/api/v1',
    init,
    includeAdminSessionHeader: true,
    invalidEnvelopeMessage,
    createError: (message, status) => new SystemConfigApiError(message, status),
  });
}

export function fetchSystemConfigs(query: SystemConfigQuery = {}) {
  const params = new URLSearchParams({ page: String(query.page ?? 1), pageSize: String(query.pageSize ?? 20) });
  if (query.module) params.set('module', query.module);
  return requestSystemConfigJson<SystemConfigList>(`/admin/system-configs?${params.toString()}`, undefined, '系统配置列表响应格式错误');
}

export function updateSystemConfig(key: SystemConfigWriteDto['key'], input: Omit<SystemConfigWriteDto, 'key'>) {
  return requestSystemConfigJson<SystemConfigReadDto>(
    `/admin/system-configs/${encodeURIComponent(key)}`,
    { method: 'PUT', body: JSON.stringify(input) },
    '系统配置保存响应格式错误',
  );
}

export function getSystemConfigErrorMessage(error: unknown, fallback: string) {
  if (error instanceof SystemConfigApiError) {
    if (error.status === 401) return '登录状态已失效，请重新登录';
    if (error.status === 403) return '你没有系统配置管理权限';
    return error.message;
  }
  return fallback;
}
