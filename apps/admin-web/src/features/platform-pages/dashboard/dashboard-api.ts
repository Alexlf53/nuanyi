'use client';

import { requestAdminJson } from '../shared/admin-api-client';
import type { DashboardSummary, DashboardSummaryDto } from './dashboard-contract';

export const ADMIN_WORKBENCH_API_BASE_PATH = '/api/v1';
export const ADMIN_WORKBENCH_SUMMARY_ENDPOINT = '/admin/workbench/summary';

export class DashboardSummaryApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = 'DashboardSummaryApiError';
  }
}

export function getSafeDashboardSummaryErrorMessage(error: unknown) {
  if (error instanceof DashboardSummaryApiError) {
    return error.status === 404 ? '工作台数据暂不可用，请稍后重试' : error.message;
  }

  return '工作台数据加载失败，请稍后重试';
}

function mapDashboardSummary(dto: DashboardSummaryDto): DashboardSummary {
  return dto;
}

export async function fetchDashboardSummary() {
  const summary = await requestAdminJson<DashboardSummaryDto>(ADMIN_WORKBENCH_SUMMARY_ENDPOINT, {
    basePath: ADMIN_WORKBENCH_API_BASE_PATH,
    includeAdminSessionHeader: true,
    invalidEnvelopeMessage: '工作台数据格式异常',
    createError: (message, status) => new DashboardSummaryApiError(message, status),
  });

  return mapDashboardSummary(summary);
}
