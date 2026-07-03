export type MpJobDataSource = 'mock' | 'api';

function normalizeJobDataSource(value?: string): MpJobDataSource {
  return value === 'mock' ? 'mock' : 'api';
}

export const MP_JOB_DATA_SOURCE: MpJobDataSource = normalizeJobDataSource(import.meta.env.VITE_MP_JOB_DATA_SOURCE);
export const MP_API_BASE_URL = import.meta.env.VITE_MP_API_BASE_URL ?? 'http://127.0.0.1:3001';
export const MP_API_TIMEOUT_MS = 8000;
export const MP_MINIAPP_SESSION_USER_ID = import.meta.env.VITE_MP_SESSION_USER_ID ?? 'user-without-certification';

export function isJobApiEnabled() {
  return MP_JOB_DATA_SOURCE === 'api';
}
