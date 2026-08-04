const mpEnv = import.meta.env ?? {};
const DEFAULT_MP_API_BASE_URL = mpEnv.PROD ? 'https://api.alexlf.ccwu.cc' : 'http://127.0.0.1:3001';

export const MP_API_BASE_URL = mpEnv.VITE_MP_API_BASE_URL ?? DEFAULT_MP_API_BASE_URL;
export const MP_API_TIMEOUT_MS = 8000;
