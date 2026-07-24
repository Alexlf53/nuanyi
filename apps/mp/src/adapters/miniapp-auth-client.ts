import { mpRequest } from './mp-request';
import type { MiniappSmsLoginResponseDto } from '@nuanyi/shared-kernel';

const MINIAPP_AUTH_SMS_SEND_PATH = '/api/v1/miniapp/auth/send-sms-code';
const MINIAPP_AUTH_SMS_LOGIN_PATH = '/api/v1/miniapp/auth/login/sms';
const MINIAPP_AUTH_PASSWORD_LOGIN_PATH = '/api/v1/miniapp/auth/login/password';
const MINIAPP_AUTH_PASSWORD_RESET_PATH = '/api/v1/miniapp/auth/reset-password';
const MINIAPP_AUTH_CURRENT_PASSWORD_RESET_PATH = '/api/v1/miniapp/auth/reset-password/current';

interface MiniappApiResponse<T> {
  success?: boolean;
  data?: T;
  error?: {
    message?: string;
  };
}

async function postAuth<T>(path: string, data: object, fallbackTitle: string, header?: Record<string, string>, auth: 'protected' | 'anonymous' = 'anonymous'): Promise<T> {
  const response = await mpRequest<MiniappApiResponse<T> | T>({
    path,
    auth,
    method: 'POST',
    data,
    header,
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

export async function sendMiniappSmsCodeByApi(mobile: string, scene: 'login' | 'reset') {
  await postAuth<void>(MINIAPP_AUTH_SMS_SEND_PATH, { phone: mobile, scene }, '验证码发送失败');
}

export async function loginMiniappByPasswordApi(mobile: string, password: string) {
  return postAuth<unknown>(
    MINIAPP_AUTH_PASSWORD_LOGIN_PATH,
    { phone: mobile, password },
    '登录失败',
  );
}

export async function loginMiniappBySmsApi(mobile: string, smsCode: string) {
  return postAuth<MiniappSmsLoginResponseDto>(
    MINIAPP_AUTH_SMS_LOGIN_PATH,
    { phone: mobile, code: smsCode },
    '登录失败',
  );
}

export async function resetMiniappPasswordByApi(mobile: string, smsCode: string, newPassword: string) {
  await postAuth<void>(
    MINIAPP_AUTH_PASSWORD_RESET_PATH,
    { phone: mobile, code: smsCode, nextPassword: newPassword },
    '密码重置失败',
  );
}

export async function resetMiniappPasswordCurrentByApi(smsCode: string, newPassword: string, header: Record<string, string>) {
  await postAuth<void>(
    MINIAPP_AUTH_CURRENT_PASSWORD_RESET_PATH,
    { code: smsCode, nextPassword: newPassword },
    '当前密码重置失败',
    header,
    'protected',
  );
}
