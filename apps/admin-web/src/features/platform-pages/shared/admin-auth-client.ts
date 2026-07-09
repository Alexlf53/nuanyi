'use client';

import { requestAdminJson } from './admin-api-client';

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
};

export type AdminResetPasswordPayload = {
  account: string;
  code: string;
  nextPassword: string;
};

export type AdminAuthResult = {
  accountId?: string;
  displayName?: string;
  token?: string;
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

export const ADMIN_AUTH_API_SOURCE =
  process.env.NEXT_PUBLIC_ADMIN_AUTH_API_SOURCE === 'mock' ? 'mock' : 'api';

export const adminAuthEndpoints = {
  loginByPassword: 'POST /api/v1/admin/auth/login/password',
  loginBySms: 'POST /api/v1/admin/auth/login/sms',
  sendSmsCode: 'POST /api/v1/admin/auth/send-sms-code',
  resetPassword: 'POST /api/v1/admin/auth/reset-password',
} as const;

function requestJson<T>(path: string, body: unknown) {
  return requestAdminJson<T>(path, {
    init: { method: 'POST', body: JSON.stringify(body) },
    invalidEnvelopeMessage: '登录接口响应格式错误',
    createError: (message, status) => new AdminAuthApiError(message, status),
  });
}

const adminAuthRealClient = {
  loginByPassword(payload: AdminPasswordLoginPayload) {
    return requestJson<AdminAuthResult>('/api/v1/admin/auth/login/password', {
      credential: payload.account,
      password: payload.password,
    });
  },
  loginBySms(payload: AdminSmsLoginPayload) {
    return requestJson<AdminAuthResult>('/api/v1/admin/auth/login/sms', {
      phone: payload.mobile,
      code: payload.code,
    });
  },
  sendSmsCode(payload: AdminSendSmsCodePayload) {
    return requestJson<AdminAuthResult>('/api/v1/admin/auth/send-sms-code', {
      phone: payload.mobile,
      scene: 'login',
    });
  },
  resetPassword(payload: AdminResetPasswordPayload) {
    return requestJson<AdminAuthResult>('/api/v1/admin/auth/reset-password', {
      phone: payload.account,
      code: payload.code,
      nextPassword: payload.nextPassword,
    });
  },
};

const adminAuthMockClient = {
  loginByPassword() {
    return Promise.reject(new AdminAuthApiError('登录接口准备中，请先使用演示入口', 501));
  },
  loginBySms() {
    return Promise.reject(new AdminAuthApiError('短信登录接口准备中，请先使用演示入口', 501));
  },
  sendSmsCode() {
    return Promise.reject(new AdminAuthApiError('验证码接口准备中，请稍后再试', 501));
  },
  resetPassword() {
    return Promise.reject(new AdminAuthApiError('重置密码接口准备中，请联系管理员', 501));
  },
};

export const adminAuthClient =
  ADMIN_AUTH_API_SOURCE === 'api' ? adminAuthRealClient : adminAuthMockClient;
