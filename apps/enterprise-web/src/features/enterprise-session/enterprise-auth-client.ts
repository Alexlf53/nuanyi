import { EnterprisePermissionCode, EnterpriseRoleCode } from '@nuanyi/shared-kernel';

import type { EnterpriseAuthSession } from './enterprise-session';

export interface EnterpriseLoginInput {
  phone: string;
  password: string;
}

export interface EnterpriseSmsLoginInput {
  phone: string;
  code: string;
}

export interface EnterpriseResetPasswordInput {
  phone: string;
  code: string;
  nextPassword: string;
}

export const enterpriseAuthActionEndpoints = {
  passwordLogin: '/api/v1/enterprise/auth/login/password',
  smsLogin: '/api/v1/enterprise/auth/login/sms',
  sendSmsCode: '/api/v1/enterprise/auth/send-sms-code',
  resetPassword: '/api/v1/enterprise/auth/reset-password',
  changeCurrentPassword: '/api/v1/enterprise/auth/change-password/current',
} as const;

export class EnterpriseAuthApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = 'EnterpriseAuthApiError';
  }
}

interface EnterpriseSmsCodeResult {
  phone: string;
  code: string;
  expiresAt: string;
}

export async function loginEnterpriseByPassword(input: EnterpriseLoginInput): Promise<EnterpriseAuthSession> {
  return requireEnterpriseSession(await requestAuth(enterpriseAuthActionEndpoints.passwordLogin, {
    phone: input.phone.trim(),
    password: input.password,
  }));
}

export async function loginEnterpriseBySms(input: EnterpriseSmsLoginInput): Promise<EnterpriseAuthSession> {
  return requireEnterpriseSession(await requestAuth(enterpriseAuthActionEndpoints.smsLogin, {
    phone: input.phone.trim(),
    code: input.code.trim(),
  }));
}

export async function sendEnterpriseSmsCode(phone: string, scene: 'login' | 'reset'): Promise<EnterpriseSmsCodeResult> {
  return requireSmsCodeResult(await requestAuth(enterpriseAuthActionEndpoints.sendSmsCode, {
    phone: phone.trim(),
    scene,
  }));
}

export async function resetEnterprisePassword(input: EnterpriseResetPasswordInput): Promise<void> {
  await requestAuth(enterpriseAuthActionEndpoints.resetPassword, {
    phone: input.phone.trim(),
    code: input.code.trim(),
    nextPassword: input.nextPassword,
  });
}

export async function changeEnterpriseCurrentPassword(nextPassword: string, token: string): Promise<void> {
  await requestAuthWithoutResponse(
    enterpriseAuthActionEndpoints.changeCurrentPassword,
    { nextPassword },
    { Authorization: `Bearer ${token}` },
  );
}

async function requestAuth(path: string, body: object): Promise<unknown> {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new EnterpriseAuthApiError(await readErrorMessage(response), response.status);
  }

  return response.json() as Promise<unknown>;
}

async function requestAuthWithoutResponse(path: string, body: object, headers: HeadersInit): Promise<void> {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new EnterpriseAuthApiError(await readErrorMessage(response), response.status);
  }
}

function requireEnterpriseSession(value: unknown): EnterpriseAuthSession {
  if (
    !value
    || typeof value !== 'object'
    || typeof (value as Partial<EnterpriseAuthSession>).token !== 'string'
    || typeof (value as Partial<EnterpriseAuthSession>).mustChangePassword !== 'boolean'
    || !Array.isArray((value as Partial<EnterpriseAuthSession>).permissions)
    || !(value as Partial<EnterpriseAuthSession>).permissions?.every((permission) => Object.values(EnterprisePermissionCode).includes(permission))
    || typeof (value as Partial<EnterpriseAuthSession>).companyId !== 'string'
    || typeof (value as Partial<EnterpriseAuthSession>).accountId !== 'string'
    || typeof (value as Partial<EnterpriseAuthSession>).registeredCompanyName !== 'string'
    || typeof (value as Partial<EnterpriseAuthSession>).accountName !== 'string'
    || !hasEnterpriseRoles(value as Partial<EnterpriseAuthSession>)
  ) {
    throw new EnterpriseAuthApiError('登录接口响应格式错误', 502);
  }

  const session = value as EnterpriseAuthSession;
  if (
    !session.registeredCompanyName.trim()
    || !session.accountName.trim()
    || (session.certifiedCompanyName !== undefined && typeof session.certifiedCompanyName !== 'string')
  ) {
    throw new EnterpriseAuthApiError('登录接口响应格式错误', 502);
  }

  return value as EnterpriseAuthSession;
}

function hasEnterpriseRoles(value: Partial<EnterpriseAuthSession>): boolean {
  return Array.isArray(value.roles)
    && value.roles.length > 0
    && value.roles.every((role) => Object.values(EnterpriseRoleCode).includes(role));
}

function requireSmsCodeResult(value: unknown): EnterpriseSmsCodeResult {
  if (
    !value
    || typeof value !== 'object'
    || typeof (value as Partial<EnterpriseSmsCodeResult>).phone !== 'string'
    || typeof (value as Partial<EnterpriseSmsCodeResult>).code !== 'string'
    || typeof (value as Partial<EnterpriseSmsCodeResult>).expiresAt !== 'string'
  ) {
    throw new EnterpriseAuthApiError('验证码接口响应格式错误', 502);
  }

  return value as EnterpriseSmsCodeResult;
}

async function readErrorMessage(response: Response): Promise<string> {
  try {
    const body = await response.json() as { message?: string; error?: { message?: string } };
    return body.error?.message ?? body.message ?? `请求失败（${response.status}）`;
  } catch {
    return `请求失败（${response.status}）`;
  }
}
