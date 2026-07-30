import { mpRequest } from './mp-request';
import type { MiniappSmsLoginResponseDto } from '@nuanyi/shared-kernel';

const MINIAPP_AUTH_SMS_SEND_PATH = '/api/v1/miniapp/auth/send-sms-code';
const MINIAPP_AUTH_SMS_LOGIN_PATH = '/api/v1/miniapp/auth/login/sms';
const MINIAPP_AUTH_PASSWORD_LOGIN_PATH = '/api/v1/miniapp/auth/login/password';
const MINIAPP_AUTH_PASSWORD_RESET_PATH = '/api/v1/miniapp/auth/reset-password';
const MINIAPP_AUTH_CURRENT_PASSWORD_CHANGE_PATH = '/api/v1/miniapp/auth/change-password/current';

export type MiniappSessionResponseDto = Omit<
  MiniappSmsLoginResponseDto,
  'registration'
>;

async function postAuth<T>(path: string, data: object, fallbackTitle: string, header?: Record<string, string>, auth: 'protected' | 'anonymous' = 'anonymous'): Promise<T> {
  return mpRequest<T>({
    path,
    auth,
    method: 'POST',
    data,
    header,
    errorTitle: fallbackTitle,
  });
}

export async function sendMiniappSmsCodeByApi(mobile: string, scene: 'login' | 'reset') {
  await postAuth<void>(MINIAPP_AUTH_SMS_SEND_PATH, { phone: mobile, scene }, '验证码发送失败');
}

export async function loginMiniappByPasswordApi(
  mobile: string,
  password: string,
): Promise<MiniappSessionResponseDto> {
  return postAuth<MiniappSessionResponseDto>(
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

export async function changeMiniappPasswordCurrentByApi(newPassword: string, header: Record<string, string>) {
  await postAuth<void>(
    MINIAPP_AUTH_CURRENT_PASSWORD_CHANGE_PATH,
    { nextPassword: newPassword },
    '密码修改失败',
    header,
    'protected',
  );
}
