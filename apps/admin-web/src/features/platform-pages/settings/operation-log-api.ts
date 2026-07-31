'use client';

import { requestAdminJson } from '../shared/admin-api-client';

const OPERATION_LOG_API_BASE_PATH = '/api/v1';
const OPERATION_LOG_ENDPOINT = '/admin/settings/operation-logs';

export type OperationLogQuery = {
  keyword?: string;
  module?: string;
  result?: string;
  page?: number;
  pageSize?: number;
};

type OperationLogListItemDto = {
  logId: string;
  operatorName: string;
  action: string;
  module: string;
  targetObject: string;
  beforeStatus?: string | null;
  afterStatus?: string | null;
  result: string;
  operatedAt: string;
};

type OperationLogListResponseDto = {
  items: OperationLogListItemDto[];
  pagination: OperationLogPagination;
};

export type OperationLogRow = {
  key: string;
  operatorName: string;
  action: string;
  module: string;
  target: string;
  beforeStatus: string;
  afterStatus: string;
  result: string;
  createdAt: string;
};

export type OperationLogPagination = {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
};

export type OperationLogList = {
  items: OperationLogRow[];
  pagination: OperationLogPagination;
};

const DEFAULT_OPERATION_LOG_PAGE = 1;
const DEFAULT_OPERATION_LOG_PAGE_SIZE = 20;

function formatOperationLogTime(value: string) {
  const date = new Date(value);

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-') + ` ${[
    String(date.getHours()).padStart(2, '0'),
    String(date.getMinutes()).padStart(2, '0'),
    String(date.getSeconds()).padStart(2, '0'),
  ].join(':')}`;
}

export class OperationLogApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = 'OperationLogApiError';
  }
}

function buildOperationLogListPath(query: OperationLogQuery) {
  const params = new URLSearchParams();

  params.set('page', String(query.page));
  params.set('pageSize', String(query.pageSize));

  if (query.keyword) {
    params.set('keyword', query.keyword);
  }

  if (query.module && query.module !== 'all') {
    params.set('module', query.module);
  }

  if (query.result && query.result !== 'all') {
    params.set('result', query.result);
  }

  const queryString = params.toString();
  return queryString ? `${OPERATION_LOG_ENDPOINT}?${queryString}` : OPERATION_LOG_ENDPOINT;
}

function mapOperationLogRow(item: OperationLogListItemDto): OperationLogRow {
  return {
    key: item.logId,
    operatorName: item.operatorName,
    action: item.action,
    module: item.module,
    target: item.targetObject,
    beforeStatus: item.beforeStatus ?? '-',
    afterStatus: item.afterStatus ?? '-',
    result: item.result,
    createdAt: formatOperationLogTime(item.operatedAt),
  };
}

export function getOperationLogErrorMessage(error: unknown) {
  if (error instanceof OperationLogApiError) {
    return error.status === 404 ? '操作日志暂时无法加载，请稍后重试' : error.message;
  }

  return '操作日志加载失败，请稍后重试';
}

export async function fetchOperationLogs(query: OperationLogQuery = {}): Promise<OperationLogList> {
  const normalizedQuery = {
    ...query,
    page: query.page ?? DEFAULT_OPERATION_LOG_PAGE,
    pageSize: query.pageSize ?? DEFAULT_OPERATION_LOG_PAGE_SIZE,
  };
  const data = await requestAdminJson<OperationLogListResponseDto>(buildOperationLogListPath(normalizedQuery), {
    basePath: OPERATION_LOG_API_BASE_PATH,
    requireAdminBearer: true,
    invalidEnvelopeMessage: '操作日志数据格式异常',
    createError: (message, status) => new OperationLogApiError(message, status),
  });

  return {
    items: data.items.map(mapOperationLogRow),
    pagination: data.pagination,
  };
}
