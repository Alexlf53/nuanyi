'use client';

import { PlatformPermissionCode } from '@nuanyi/shared-kernel';

export type AdminApiResponseEnvelope<T> = {
  success: true;
  data: T;
};

type AdminApiErrorBody = {
  success?: false;
  message?: string | string[];
  error?: string;
  statusCode?: number;
};

type AdminApiErrorFactory = (message: string, status: number) => Error;

export type AdminRequestJsonOptions = {
  basePath?: string;
  init?: RequestInit;
  includeAdminSessionHeader?: boolean;
  invalidEnvelopeMessage?: string;
  createError: AdminApiErrorFactory;
};

export const ADMIN_SESSION_ACCOUNT_HEADER = 'x-admin-session-account-id';
export const ADMIN_SESSION_ROLE_HEADER = 'x-admin-session-role-code';
const ADMIN_API_DEFAULT_ORIGIN = 'http://127.0.0.1:3001';
const ADMIN_SESSION_STORAGE_KEY = 'nuanyi.admin.session';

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

export function getAdminSessionAccountId() {
  return getAdminSession().accountId;
}

export function getAdminSessionRoleCode() {
  const [roleCode] = getAdminSession().roles;
  if (!roleCode) {
    throw new Error('平台 session 未返回 roles');
  }
  return roleCode;
}

export function saveAdminSession(session: AdminSession) {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(ADMIN_SESSION_STORAGE_KEY, JSON.stringify(session));
  }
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
  try {
    const body = (await response.json()) as AdminApiErrorBody;

    if (Array.isArray(body.message)) {
      return body.message.join('；');
    }

    return body.message ?? body.error ?? `请求失败（${response.status}）`;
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
    includeAdminSessionHeader = false,
    invalidEnvelopeMessage = '接口响应格式错误：缺少 success/data 包裹',
    createError,
  }: AdminRequestJsonOptions,
): Promise<T> {
  const session = includeAdminSessionHeader ? getAdminSession() : null;
  const response = await fetch(buildAdminApiUrl(path, basePath), {
    ...init,
    headers: {
      ...(init?.body ? { 'content-type': 'application/json' } : {}),
      ...(session ? { Authorization: `Bearer ${session.token}` } : {}),
      ...init?.headers,
    },
  });

  if (!response.ok) {
    throw createError(await readAdminApiErrorMessage(response), response.status);
  }

  const body = (await response.json()) as unknown;

  if (!isAdminApiResponseEnvelope<T>(body)) {
    throw createError(invalidEnvelopeMessage, 502);
  }

  return body.data;
}
