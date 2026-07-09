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

export const INTERVIEW_READINESS_MESSAGE = '可查看面试记录，并继续处理跟进与结果记录。';
export const INTERVIEW_ACTION_DISABLED_REASON = '平台端未开放改期、取消、代确认等动作；当前只保留跟进和结果记录。';
export const INTERVIEW_EXCEPTION_ACTION_PENDING_REASON = '当前暂不支持此状态调整。';
export const INTERVIEW_API_PENDING_PREFIX = '待补充';
export const INTERVIEW_FIXTURE_SOURCE_LABEL = '平台代录 readiness fixture';

export const interviewApiSource = {
  primary: 'admin-api',
  fallback: 'local-fixture',
} as const;
