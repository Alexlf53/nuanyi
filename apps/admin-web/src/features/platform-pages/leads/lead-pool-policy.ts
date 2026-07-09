export const LEAD_POOL_API_SOURCE =
  process.env.NEXT_PUBLIC_LEAD_POOL_API_SOURCE === 'mock' ? 'mock' : 'api';
export const LEAD_POOL_SEARCH_TRIGGER = 'submit' as const;
export const LEAD_POOL_TABLE_SCROLL_X = 1760;
export const leadPoolApiEndpoints = {
  list: 'GET /admin/application-leads',
  detail: 'GET /admin/application-leads/:leadId',
} as const;
export const leadPoolActionEndpoints = {
  followup: 'POST /api/v1/admin/application-leads/:leadId/follow-records',
  complete: 'POST /api/v1/admin/application-leads/:leadId/complete',
  assign: 'POST /api/v1/admin/application-leads/:leadId/assign',
  overrideStatus: 'POST /api/v1/admin/application-leads/:leadId/override-status',
} as const;
export const LEAD_POOL_ACTION_REAL_API_POLICY = {
  source: 'api',
  refreshDetailSourceOfTruth: 'backend_detail_after_refresh',
  mockOrPrepareOnlyMayKeepActionDetailAfterRefresh: true,
} as const;
export const LEAD_POOL_RBAC_PERMISSION_DENIED_ERROR_CODE = 'AUTH_PERMISSION_DENIED' as const;
export const LEAD_POOL_RBAC_FORBIDDEN_ACTION_COPY = '暂无权限执行该操作，请联系管理员' as const;
export const followupActionUnavailableMessage = '暂未接入';
export const leadPoolApiQueryKeys = [
  'keyword',
  'candidateNameOrMobile',
  'companyName',
  'jobTitle',
  'status',
  'city',
  'submittedFrom',
  'submittedTo',
  'page',
  'pageSize',
] as const;
export const leadPoolForbiddenApiQueryKeys = [
  'leadStatus',
  'appliedStartDate',
  'appliedEndDate',
] as const;
export const LEAD_POOL_DEFAULT_API_SOURCE = 'api' as const;
export const LEAD_POOL_API_BASE_PATH = '/api/v1';
export const ADMIN_SESSION_ACCOUNT_HEADER = 'x-admin-session-account-id';

export class LeadPoolApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'LeadPoolApiError';
  }
}

export function getSafeLeadPoolActionErrorMessage(error: unknown) {
  if (error instanceof LeadPoolApiError && error.status === 401) {
    return '请重新登录';
  }

  if (error instanceof LeadPoolApiError && error.status === 403) {
    return LEAD_POOL_RBAC_FORBIDDEN_ACTION_COPY;
  }

  return '操作失败，请稍后重试';
}

export function getSafeLeadPoolReadErrorMessage(error: unknown, fallback = '线索加载失败，请稍后重试') {
  if (error instanceof LeadPoolApiError && error.status === 401) {
    return '请重新登录';
  }

  return fallback;
}
