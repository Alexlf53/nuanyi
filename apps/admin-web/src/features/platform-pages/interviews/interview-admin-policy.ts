export const interviewAdminApiBasePath = '/api/v1';

export const interviewAdminApiEndpoints = {
  list: '/admin/interviews',
  detail: (interviewId: string) => `/admin/interviews/${encodeURIComponent(interviewId)}`,
} as const;

export const interviewAdminActionEndpoints = {
  followup: (interviewId: string) => `/admin/interviews/${encodeURIComponent(interviewId)}/follow-records`,
  markPassed: (interviewId: string) => `/admin/interviews/${encodeURIComponent(interviewId)}/mark-passed`,
  markNotPassed: (interviewId: string) => `/admin/interviews/${encodeURIComponent(interviewId)}/mark-not-passed`,
  setStatus: (interviewId: string) => `/admin/interviews/${encodeURIComponent(interviewId)}/set-status`,
} as const;

export const INTERVIEW_READINESS_MESSAGE = '平台端面试默认走真实 admin API，接口失败时才回退到本地 fallback。';
export const INTERVIEW_ACTION_DISABLED_REASON = '平台端未开放改期、取消、代确认等动作；当前只保留跟进和结果记录。';
export const INTERVIEW_EXCEPTION_ACTION_PENDING_REASON = '平台直改为已拒绝、已取消、已超时待 API admin set-status endpoint 开放。';
export const INTERVIEW_API_PENDING_PREFIX = '待 API 返回';
export const INTERVIEW_FIXTURE_SOURCE_LABEL = '平台代录 readiness fixture';

export const interviewApiSource = {
  primary: 'admin-api',
  fallback: 'local-fixture',
} as const;
