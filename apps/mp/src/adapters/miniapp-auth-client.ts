import { MP_API_BASE_URL } from './mp-config';
import { mpRequest } from './mp-request';

const MINIAPP_AUTH_SMS_SEND_PATH = '/api/v1/miniapp/auth/send-sms-code';
const MINIAPP_AUTH_SMS_LOGIN_PATH = '/api/v1/miniapp/auth/login/sms';
const MINIAPP_AUTH_PASSWORD_LOGIN_PATH = '/api/v1/miniapp/auth/login/password';
const MINIAPP_AUTH_PASSWORD_RESET_PATH = '/api/v1/miniapp/auth/reset-password';

interface MiniappApiResponse<T> {
  success?: boolean;
  data?: T;
  error?: {
    message?: string;
  };
}

export interface MiniappAuthSessionDto {
  userId?: string;
  mobile?: string;
}

function isRealAuthApiEnabled() {
  return /^https?:\/\//i.test(MP_API_BASE_URL) && !MP_API_BASE_URL.includes('127.0.0.1:3001');
}

async function postAuth<T>(path: string, data: object, fallbackTitle: string): Promise<T> {
  const response = await mpRequest<MiniappApiResponse<T> | T>({
    path,
    method: 'POST',
    data,
    errorTitle: fallbackTitle,
  });

  if (typeof response === 'object' && response !== null && 'success' in response) {
    if (response.success === false) {
      throw new Error(response.error?.message || fallbackTitle);
    }

    return (response.data ?? {}) as T;
  }

  return response as T;
}

export async function sendMiniappSmsCodeByApi(mobile: string) {
  if (!isRealAuthApiEnabled()) {
    throw new Error('当前仍使用演示验证码流程');
  }

  await postAuth<void>(MINIAPP_AUTH_SMS_SEND_PATH, { phone: mobile, scene: 'login' }, '验证码发送失败');
}

export async function loginMiniappByPasswordApi(mobile: string, password: string) {
  if (!isRealAuthApiEnabled()) {
    throw new Error('当前仍使用演示密码登录流程');
  }

  return postAuth<MiniappAuthSessionDto>(
    MINIAPP_AUTH_PASSWORD_LOGIN_PATH,
    { phone: mobile, password },
    '登录失败',
  );
}

export async function loginMiniappBySmsApi(mobile: string, smsCode: string) {
  if (!isRealAuthApiEnabled()) {
    throw new Error('当前仍使用演示验证码登录流程');
  }

  return postAuth<MiniappAuthSessionDto>(
    MINIAPP_AUTH_SMS_LOGIN_PATH,
    { phone: mobile, code: smsCode },
    '登录失败',
  );
}

export async function resetMiniappPasswordByApi(mobile: string, smsCode: string, newPassword: string) {
  if (!isRealAuthApiEnabled()) {
    throw new Error('当前仍使用演示密码重置流程');
  }

  await postAuth<void>(
    MINIAPP_AUTH_PASSWORD_RESET_PATH,
    { phone: mobile, code: smsCode, nextPassword: newPassword },
    '密码重置失败',
  );
}
