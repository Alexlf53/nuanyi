export type MpJobDataSource = 'mock' | 'api';

const mpEnv = import.meta.env ?? {};

function normalizeJobDataSource(value?: string): MpJobDataSource {
  return value === 'mock' ? 'mock' : 'api';
}

export const MP_JOB_DATA_SOURCE: MpJobDataSource = normalizeJobDataSource(mpEnv.VITE_MP_JOB_DATA_SOURCE);
export const MP_API_BASE_URL = mpEnv.VITE_MP_API_BASE_URL ?? 'http://127.0.0.1:3001';
export const MP_API_TIMEOUT_MS = 8000;

export function isJobApiEnabled() {
  return MP_JOB_DATA_SOURCE === 'api';
}
