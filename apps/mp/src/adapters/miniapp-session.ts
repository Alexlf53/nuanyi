import { MP_MINIAPP_SESSION_USER_ID } from './mp-config';
import {
  loginMiniappByPasswordApi,
  loginMiniappBySmsApi,
  resetMiniappPasswordByApi,
  sendMiniappSmsCodeByApi
} from './miniapp-auth-client';

export const MINIAPP_SESSION_USER_ID_HEADER = 'x-miniapp-session-user-id';
export const MINIAPP_DEMO_MOBILE = '13800000000';

const demoPassword = 'nuanyi-demo';
const demoSmsCode = '123456';

export interface MiniappSessionContext {
  userId: string;
  header: Record<string, string>;
}

export type MiniappLoginMode = 'password' | 'sms';

export interface MiniappPasswordLoginInput {
  mobile: string;
  password: string;
}

export interface MiniappSmsLoginInput {
  mobile: string;
  smsCode: string;
}

export interface MiniappResetPasswordInput {
  mobile: string;
  smsCode: string;
  newPassword: string;
}

export interface MiniappWechatLoginProviderResult {
  code?: string;
  sessionKey?: string;
  openId?: string;
  unionId?: string;
}

export interface MiniappSessionProviderContract {
  mode: 'dev-header' | 'real-wechat';
  login(): Promise<MiniappWechatLoginProviderResult | undefined>;
  resolveCandidateSession(): MiniappSessionContext | Promise<MiniappSessionContext>;
}

function createDevHeaderMiniappSessionContext(): MiniappSessionContext {
  return {
    userId: MP_MINIAPP_SESSION_USER_ID,
    header: {
      [MINIAPP_SESSION_USER_ID_HEADER]: MP_MINIAPP_SESSION_USER_ID,
    },
  };
}

export const miniappSessionProvider: MiniappSessionProviderContract = {
  mode: 'dev-header',
  async login() {
    return undefined;
  },
  resolveCandidateSession() {
    return createDevHeaderMiniappSessionContext();
  },
};

export function getMiniappSessionContext(): MiniappSessionContext {
  return createDevHeaderMiniappSessionContext();
}

export function createMiniappSessionHeader() {
  return getMiniappSessionContext().header;
}

export async function sendMiniappSmsCode(mobile: string): Promise<void> {
  if (!isMobile(mobile)) {
    throw new Error('请输入正确手机号');
  }

  try {
    await sendMiniappSmsCodeByApi(mobile.trim());
    return;
  } catch (error) {
    if (!shouldFallbackToDemo(error)) {
      throw error;
    }
  }

  await waitForMockLatency();
}

export async function loginMiniappByPassword(
  input: MiniappPasswordLoginInput,
): Promise<MiniappSessionContext> {
  try {
    const session = await loginMiniappByPasswordApi(input.mobile.trim(), input.password);
    return {
      userId: session.userId || MP_MINIAPP_SESSION_USER_ID,
      header: {
        [MINIAPP_SESSION_USER_ID_HEADER]: session.userId || MP_MINIAPP_SESSION_USER_ID,
      },
    };
  } catch (error) {
    if (!shouldFallbackToDemo(error)) {
      throw error;
    }
  }

  await waitForMockLatency();

  if (input.mobile.trim() !== MINIAPP_DEMO_MOBILE || input.password !== demoPassword) {
    throw new Error('手机号或密码不正确');
  }

  return getMiniappSessionContext();
}

export async function loginMiniappBySms(input: MiniappSmsLoginInput): Promise<MiniappSessionContext> {
  try {
    const session = await loginMiniappBySmsApi(input.mobile.trim(), input.smsCode.trim());
    return {
      userId: session.userId || MP_MINIAPP_SESSION_USER_ID,
      header: {
        [MINIAPP_SESSION_USER_ID_HEADER]: session.userId || MP_MINIAPP_SESSION_USER_ID,
      },
    };
  } catch (error) {
    if (!shouldFallbackToDemo(error)) {
      throw error;
    }
  }

  await waitForMockLatency();

  if (input.mobile.trim() !== MINIAPP_DEMO_MOBILE || input.smsCode.trim() !== demoSmsCode) {
    throw new Error('手机号或验证码不正确');
  }

  return getMiniappSessionContext();
}

export async function resetMiniappPassword(input: MiniappResetPasswordInput): Promise<void> {
  if (!isMobile(input.mobile)) {
    throw new Error('请输入正确手机号');
  }

  try {
    await resetMiniappPasswordByApi(input.mobile.trim(), input.smsCode.trim(), input.newPassword);
    return;
  } catch (error) {
    if (!shouldFallbackToDemo(error)) {
      throw error;
    }
  }

  await waitForMockLatency();

  if (input.smsCode.trim() !== demoSmsCode) {
    throw new Error('验证码不正确');
  }

  if (input.newPassword.length < 6) {
    throw new Error('新密码至少 6 位');
  }
}

export function getMiniappDemoSmsCode() {
  return demoSmsCode;
}

function isMobile(value: string) {
  return /^1\d{10}$/.test(value.trim());
}

function waitForMockLatency(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, 120);
  });
}

function shouldFallbackToDemo(error: unknown) {
  return error instanceof Error && error.message.includes('当前仍使用演示');
}
