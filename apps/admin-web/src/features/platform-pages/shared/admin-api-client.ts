'use client';

import { PlatformPermissionCode } from '@nuanyi/shared-kernel';

export type AdminApiResponseEnvelope<T> = {
  success: true;
  data: T;
};

type AdminApiErrorBody = {
  success?: false;
  message?: string | string[];
  error?: string | { message?: unknown } | null;
  statusCode?: number;
};

type AdminApiErrorFactory = (message: string, status: number) => Error;

export const ADMIN_NETWORK_BUSY_MESSAGE = '网络繁忙，刷新重试';
export const ADMIN_PERMISSION_DENIED_MESSAGE = '暂无权限，请联系管理员';
export const ADMIN_NETWORK_UNAVAILABLE_EVENT = 'nuanyi:admin-network-unavailable';

export function isAdminNetworkBusyMessage(message: string | null | undefined): boolean {
  return message === ADMIN_NETWORK_BUSY_MESSAGE;
}

export type AdminRequestJsonOptions = {
  basePath?: string;
  init?: RequestInit;
  requireAdminBearer?: boolean;
  invalidEnvelopeMessage?: string;
  createError: AdminApiErrorFactory;
};

const ADMIN_API_DEFAULT_ORIGIN = 'http://127.0.0.1:3001';
const ADMIN_SESSION_STORAGE_KEY = 'nuanyi.admin.session';
let hasRedirectedForExpiredSession = false;

export type AdminSession = {
  token: string;
  accountId: string;
  roles: string[];
  permissions: PlatformPermissionCode[];
  dataScope?: string | null;
};

export function getAdminApiBaseUrl() {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, '') ?? '';
  const normalizedBaseUrl = baseUrl.endsWith('/api/v1') ? baseUrl.slice(0, -3) : baseUrl;

  if (typeof window !== 'undefined') {
    return '';
  }

  return normalizedBaseUrl || ADMIN_API_DEFAULT_ORIGIN;
}

export function buildAdminApiUrl(path: string, basePath = '') {
  return `${getAdminApiBaseUrl()}${basePath}${path}`;
}

export function saveAdminSession(session: AdminSession) {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(ADMIN_SESSION_STORAGE_KEY, JSON.stringify(session));
  }
}

export function clearAdminSession() {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
  }
}

function redirectToAdminLoginAfter401() {
  if (typeof window === 'undefined' || hasRedirectedForExpiredSession) {
    return;
  }

  hasRedirectedForExpiredSession = true;
  clearAdminSession();
  const redirect = `${window.location.pathname}${window.location.search}`;
  window.location.assign(`/login?reason=session-expired&redirect=${encodeURIComponent(redirect)}`);
}

function isPermissionCode(value: string): value is PlatformPermissionCode {
  return Object.values(PlatformPermissionCode).includes(value as PlatformPermissionCode);
}

function getStoredAdminSession(): AdminSession | null {
  if (typeof window === 'undefined') {
    return null;
  }

  const value = window.localStorage.getItem(ADMIN_SESSION_STORAGE_KEY);
  if (!value) {
    return null;
  }

  try {
    const session = JSON.parse(value) as Partial<AdminSession>;
    if (
      typeof session.token !== 'string'
      || typeof session.accountId !== 'string'
      || !Array.isArray(session.roles)
      || !session.roles.every((role) => typeof role === 'string')
      || !Array.isArray(session.permissions)
      || !session.permissions.every((permission) => typeof permission === 'string' && isPermissionCode(permission))
    ) {
      return null;
    }

    return {
      token: session.token,
      accountId: session.accountId,
      roles: [...session.roles],
      permissions: [...session.permissions],
      ...(session.dataScope === null || typeof session.dataScope === 'string' ? { dataScope: session.dataScope } : {}),
    };
  } catch {
    return null;
  }
}

export function getAdminSession(): AdminSession {
  const session = getStoredAdminSession();
  if (!session) {
    throw new Error('平台登录状态缺失，请先登录');
  }
  return session;
}

export async function readAdminApiErrorMessage(response: Response) {
  if (response.status === 401) {
    return '登录状态已失效，请重新登录';
  }

  if (response.status === 403) {
    return ADMIN_PERMISSION_DENIED_MESSAGE;
  }

  if (response.status >= 500) {
    return ADMIN_NETWORK_BUSY_MESSAGE;
  }

  try {
    const body = (await response.json()) as AdminApiErrorBody;
    const bodyMessage = typeof body.message === 'string'
      ? body.message
      : Array.isArray(body.message)
        ? body.message.filter((item): item is string => typeof item === 'string' && item.trim().length > 0).join('；')
        : '';
    const nestedErrorMessage = typeof body.error === 'string'
      ? body.error
      : typeof body.error === 'object' && body.error !== null && typeof body.error.message === 'string'
        ? body.error.message
        : '';

    if (bodyMessage.trim().length > 0) {
      return bodyMessage;
    }

    if (nestedErrorMessage.trim().length > 0) {
      return nestedErrorMessage;
    }

    return `请求失败（${response.status}）`;
  } catch {
    return `请求失败（${response.status}）`;
  }
}

export function isAdminApiResponseEnvelope<T>(value: unknown): value is AdminApiResponseEnvelope<T> {
  return (
    typeof value === 'object' &&
    value !== null &&
    'success' in value &&
    'data' in value &&
    (value as { success?: unknown }).success === true
  );
}

export async function requestAdminJson<T>(
  path: string,
  {
    basePath = '',
    init,
    requireAdminBearer = false,
    invalidEnvelopeMessage = '接口响应格式错误：缺少 success/data 包裹',
    createError,
  }: AdminRequestJsonOptions,
): Promise<T> {
  let response: Response;
  try {
    response = await requestAdminResponse(path, { basePath, init, requireAdminBearer });
  } catch {
    notifyAdminNetworkUnavailable();
    throw createError(ADMIN_NETWORK_BUSY_MESSAGE, 0);
  }

  if (!response.ok) {
    const message = await readAdminApiErrorMessage(response);
    if (response.status >= 500) {
      notifyAdminNetworkUnavailable();
    }
    throw createError(message, response.status);
  }

  const body = (await response.json()) as unknown;

  if (!isAdminApiResponseEnvelope<T>(body)) {
    throw createError(invalidEnvelopeMessage, 502);
  }

  return body.data;
}

function notifyAdminNetworkUnavailable() {
  if (typeof window === 'undefined' || !('dispatchEvent' in window)) {
    return;
  }

  window.dispatchEvent(new Event(ADMIN_NETWORK_UNAVAILABLE_EVENT));
}

export async function requestAdminResponse(
  path: string,
  {
    basePath = '',
    init,
    requireAdminBearer = false,
  }: Pick<AdminRequestJsonOptions, 'basePath' | 'init' | 'requireAdminBearer'> = {},
): Promise<Response> {
  const session = requireAdminBearer ? getAdminSession() : null;
  const response = await fetch(buildAdminApiUrl(path, basePath), {
    ...init,
    headers: {
      ...(init?.body ? { 'content-type': 'application/json' } : {}),
      ...(session ? { Authorization: `Bearer ${session.token}` } : {}),
      ...init?.headers,
    },
  });

  if (!response.ok) {
    if (response.status === 401) {
      redirectToAdminLoginAfter401();
    }
  }

  return response;
}
