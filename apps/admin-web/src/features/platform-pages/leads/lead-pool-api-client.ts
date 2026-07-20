import type { LeadPoolListQuery } from './lead-pool-contract';
import {
  LEAD_POOL_API_BASE_PATH,
  LeadPoolApiError,
} from './lead-pool-policy';
import { requestAdminJson } from '../shared/admin-api-client';

export type PageResponseDto<TItem> = {
  items: TItem[];
  pagination: {
    page: number;
    pageSize: number;
    total?: number;
    totalItems?: number;
    totalPages?: number;
  };
  statusCounts: {
    total: number;
    pending_assignment: number;
    pending_follow: number;
    following: number;
    completed: number;
  };
};

export function buildApplicationLeadListPath(path: string, query: LeadPoolListQuery) {
  const params = new URLSearchParams();
  const page = query.page ?? 1;
  const pageSize = query.pageSize ?? 10;
  const keyword = query.keyword?.trim();

  if (keyword) {
    params.set('keyword', keyword);
    params.set('candidateNameOrMobile', keyword);
  }
  if (query.companyName?.trim()) {
    params.set('companyName', query.companyName.trim());
  }
  if (query.jobTitle?.trim()) {
    params.set('jobTitle', query.jobTitle.trim());
  }
  if (query.leadStatus && query.leadStatus !== 'all') {
    params.set('status', query.leadStatus);
  }
  if (query.city && query.city !== 'all') {
    params.set('city', query.city);
  }
  if (query.slaStatus === 'overdue') {
    params.set('slaStatus', query.slaStatus);
  }
  if (query.dateRange) {
    params.set('submittedFrom', query.dateRange[0]);
    params.set('submittedTo', query.dateRange[1]);
  }
  params.set('page', String(page));
  params.set('pageSize', String(pageSize));

  const queryString = params.toString();

  return queryString ? `${path}?${queryString}` : path;
}

export async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  return requestAdminJson<T>(path, {
    basePath: LEAD_POOL_API_BASE_PATH,
    init,
    includeAdminSessionHeader: true,
    invalidEnvelopeMessage: '接口响应格式错误',
    createError: (message, status) => new LeadPoolApiError(message, status),
  });
}
