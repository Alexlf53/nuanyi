export const interviewAdminApiBasePath = '/api/v1';

export const interviewAdminApiEndpoints = {
  list: '/admin/interviews',
  detail: (interviewId: string) => `/admin/interviews/${encodeURIComponent(interviewId)}`,
} as const;

export const interviewAdminActionEndpoints = {
  followup: (interviewId: string) => `/admin/interviews/${encodeURIComponent(interviewId)}/follow-records`,
  result: (interviewId: string) => `/admin/interviews/${encodeURIComponent(interviewId)}/result`,
} as const;

export const INTERVIEW_READINESS_MESSAGE = '平台端 admin interview API adapter 已预接入，真实接口未齐时继续走本地 fallback。';
export const INTERVIEW_ACTION_DISABLED_REASON = '平台端 admin interview 动作接口未开放，当前只保留本地 fallback，不穿透企业端或小程序端接口。';
export const INTERVIEW_API_PENDING_PREFIX = '待 API 返回';
export const INTERVIEW_FIXTURE_SOURCE_LABEL = '平台代录 readiness fixture';

export const interviewApiSource = {
  primary: 'admin-api',
  fallback: 'local-fixture',
} as const;
