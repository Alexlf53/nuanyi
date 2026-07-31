'use client';

import { PlatformPermissionCode, type AdminCurrentAuthIdentityDto, type AdminCurrentPasswordChangeDto } from '@nuanyi/shared-kernel';
import {
  type AdminSession,
  buildAdminApiUrl,
  readAdminApiErrorMessage,
  requestAdminJson,
  saveAdminSession,
} from './admin-api-client';

export type AdminLoginMode = 'password' | 'sms';

export type AdminPasswordLoginPayload = {
  account: string;
  password: string;
};

export type AdminSmsLoginPayload = {
  mobile: string;
  code: string;
};

export type AdminSendSmsCodePayload = {
  mobile: string;
  scene: 'login' | 'reset';
};

export type AdminResetPasswordPayload = {
  mobile: string;
  code: string;
  nextPassword: string;
};

export type AdminAuthSession = AdminSession;

export type AdminSmsCodeResult = {
  phone: string;
  code: string;
  expiresAt: string;
};

export class AdminAuthApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'AdminAuthApiError';
  }
}

export function saveAdminAuthSession(session: AdminAuthSession) {
  saveAdminSession(session);
}

export const adminAuthEndpoints = {
  loginByPassword: 'POST /api/v1/admin/auth/login/password',
  loginBySms: 'POST /api/v1/admin/auth/login/sms',
  sendSmsCode: 'POST /api/v1/admin/auth/send-sms-code',
  resetPassword: 'POST /api/v1/admin/auth/reset-password',
  currentIdentity: 'GET /api/v1/admin/auth/me',
  changeCurrentPassword: 'POST /api/v1/admin/auth/change-password/current',
} as const;

export async function fetchAdminCurrentIdentity(): Promise<AdminCurrentAuthIdentityDto> {
  return requestAdminJson('/api/v1/admin/auth/me', {
    requireAdminBearer: true,
    createError: (message, status) => new AdminAuthApiError(message, status),
  });
}

export async function changeAdminCurrentPassword(payload: AdminCurrentPasswordChangeDto): Promise<void> {
  await requestAdminJson('/api/v1/admin/auth/change-password/current', {
    requireAdminBearer: true,
    init: {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    createError: (message, status) => new AdminAuthApiError(message, status),
  });
}

async function requestJson<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(buildAdminApiUrl(path), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new AdminAuthApiError(await readAdminApiErrorMessage(response), response.status);
  }

  return await response.json() as T;
}

function requireSession(value: unknown): AdminAuthSession {
  if (
    !value
    || typeof value !== 'object'
    || typeof (value as Partial<AdminAuthSession>).accountId !== 'string'
    || typeof (value as Partial<AdminAuthSession>).token !== 'string'
    || !Array.isArray((value as Partial<AdminAuthSession>).roles)
    || !(value as Partial<AdminAuthSession>).roles?.every((role) => typeof role === 'string')
    || !Array.isArray((value as Partial<AdminAuthSession>).permissions)
    || !(value as Partial<AdminAuthSession>).permissions?.every(
      (permission) => typeof permission === 'string' && Object.values(PlatformPermissionCode).includes(permission as PlatformPermissionCode),
    )
  ) {
    throw new AdminAuthApiError('登录接口响应格式错误', 502);
  }

  return value as AdminAuthSession;
}

function requireSmsCodeResult(value: unknown): AdminSmsCodeResult {
  if (
    !value
    || typeof value !== 'object'
    || typeof (value as Partial<AdminSmsCodeResult>).phone !== 'string'
    || typeof (value as Partial<AdminSmsCodeResult>).code !== 'string'
    || typeof (value as Partial<AdminSmsCodeResult>).expiresAt !== 'string'
  ) {
    throw new AdminAuthApiError('验证码接口响应格式错误', 502);
  }

  return value as AdminSmsCodeResult;
}

export const adminAuthClient = {
  async loginByPassword(payload: AdminPasswordLoginPayload) {
    return requireSession(await requestJson('/api/v1/admin/auth/login/password', {
      credential: payload.account,
      password: payload.password,
    }));
  },
  async loginBySms(payload: AdminSmsLoginPayload) {
    return requireSession(await requestJson('/api/v1/admin/auth/login/sms', {
      phone: payload.mobile,
      code: payload.code,
    }));
  },
  async sendSmsCode(payload: AdminSendSmsCodePayload) {
    return requireSmsCodeResult(await requestJson('/api/v1/admin/auth/send-sms-code', {
      phone: payload.mobile,
      scene: payload.scene,
    }));
  },
  async resetPassword(payload: AdminResetPasswordPayload) {
    const response = await fetch(buildAdminApiUrl('/api/v1/admin/auth/reset-password'), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        phone: payload.mobile,
        code: payload.code,
        nextPassword: payload.nextPassword,
      }),
    });
    if (!response.ok) {
      throw new AdminAuthApiError(await readAdminApiErrorMessage(response), response.status);
    }
  },
};
