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
  return requestAuth<EnterpriseAuthSession>(enterpriseAuthActionEndpoints.passwordLogin, {
    phone: input.phone.trim(),
    password: input.password,
  });
}

export async function loginEnterpriseBySms(input: EnterpriseSmsLoginInput): Promise<EnterpriseAuthSession> {
  return requestAuth<EnterpriseAuthSession>(enterpriseAuthActionEndpoints.smsLogin, {
    phone: input.phone.trim(),
    code: input.code.trim(),
  });
}

export async function sendEnterpriseSmsCode(phone: string, scene: 'login' | 'reset'): Promise<EnterpriseSmsCodeResult> {
  return requestAuth<EnterpriseSmsCodeResult>(enterpriseAuthActionEndpoints.sendSmsCode, {
    phone: phone.trim(),
    scene,
  });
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

async function requestAuth<T>(path: string, body: object): Promise<T> {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new EnterpriseAuthApiError(await readErrorMessage(response), response.status);
  }

  return response.json() as Promise<T>;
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

async function readErrorMessage(response: Response): Promise<string> {
  try {
    const body = await response.json() as { message?: string; error?: { message?: string } };
    return body.error?.message ?? body.message ?? `请求失败（${response.status}）`;
  } catch {
    return `请求失败（${response.status}）`;
  }
}
