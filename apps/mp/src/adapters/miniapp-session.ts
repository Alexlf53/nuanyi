import {
  loginMiniappByPasswordApi,
  loginMiniappBySmsApi,
  resetMiniappPasswordByApi,
  resetMiniappPasswordCurrentByApi,
  sendMiniappSmsCodeByApi
} from './miniapp-auth-client';
import { createMiniappUnauthenticatedError } from './mp-request-error';
import type { MiniappSmsLoginRegistration, MiniappSmsLoginResponseDto } from '@nuanyi/shared-kernel';

const MINIAPP_SESSION_STORAGE_KEY = 'nuanyi-miniapp-session';

export interface MiniappSessionContext {
  userId: string;
  token: string;
  mobile?: string;
  header: Record<string, string>;
}

export interface MiniappSmsLoginResult extends MiniappSessionContext {
  registration: MiniappSmsLoginRegistration;
  mustChangePassword: boolean;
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

export function getMiniappSessionContext(): MiniappSessionContext {
  const stored = uni.getStorageSync(MINIAPP_SESSION_STORAGE_KEY) as Partial<MiniappSessionContext> | undefined;

  if (!stored?.token) {
    throw createMiniappUnauthenticatedError();
  }

  return {
    userId: stored.userId ?? '',
    token: stored.token,
    header: {
      Authorization: `Bearer ${stored.token}`,
    },
  };
}

export function createMiniappSessionHeader() {
  return getMiniappSessionContext().header;
}

export function readMiniappSessionSubject() {
  const stored = uni.getStorageSync(MINIAPP_SESSION_STORAGE_KEY) as Partial<MiniappSessionContext> | undefined;
  const userId = typeof stored?.userId === 'string' ? stored.userId.trim() : '';
  return userId || undefined;
}

export function readMiniappSessionMobile() {
  const stored = uni.getStorageSync(MINIAPP_SESSION_STORAGE_KEY) as Partial<MiniappSessionContext> | undefined;
  return typeof stored?.mobile === 'string' && stored.mobile.trim() ? stored.mobile.trim() : undefined;
}

export function hasMiniappSession() {
  const stored = uni.getStorageSync(MINIAPP_SESSION_STORAGE_KEY) as Partial<MiniappSessionContext> | undefined;
  return typeof stored?.token === 'string' && stored.token.trim().length > 0;
}

export function clearMiniappSession() {
  uni.removeStorageSync(MINIAPP_SESSION_STORAGE_KEY);
}

export async function sendMiniappSmsCode(mobile: string, scene: 'login' | 'reset' = 'login'): Promise<void> {
  if (!isMobile(mobile)) {
    throw new Error('请输入正确手机号');
  }

  await sendMiniappSmsCodeByApi(mobile.trim(), scene);
}

export async function loginMiniappByPassword(
  input: MiniappPasswordLoginInput,
): Promise<MiniappSessionContext> {
  return saveMiniappSession(await loginMiniappByPasswordApi(input.mobile.trim(), input.password), input.mobile.trim());
}

export async function loginMiniappBySms(input: MiniappSmsLoginInput): Promise<MiniappSmsLoginResult> {
  const response = await loginMiniappBySmsApi(input.mobile.trim(), input.smsCode.trim());
  if (response.registration !== 'registered' && response.registration !== 'existing') {
    throw new Error('登录响应缺少注册状态');
  }
  const session = saveMiniappSession(response, input.mobile.trim());
  return {
    ...session,
    registration: response.registration,
    mustChangePassword: response.mustChangePassword,
  };
}

export async function resetMiniappPassword(input: MiniappResetPasswordInput): Promise<void> {
  if (!isMobile(input.mobile)) {
    throw new Error('请输入正确手机号');
  }

  await resetMiniappPasswordByApi(input.mobile.trim(), input.smsCode.trim(), input.newPassword);
}

export async function resetMiniappPasswordCurrent(input: Omit<MiniappResetPasswordInput, 'mobile'>): Promise<void> {
  await resetMiniappPasswordCurrentByApi(input.smsCode.trim(), input.newPassword, createMiniappSessionHeader());
}

function saveMiniappSession(response: unknown, mobile?: string): MiniappSessionContext {
  if (!response || typeof response !== 'object') {
    throw new Error('登录响应缺少会话信息');
  }

  const session = response as { token?: unknown; userId?: unknown };
  if (typeof session.userId !== 'string' || typeof session.token !== 'string') {
    throw new Error('登录响应缺少会话信息');
  }

  const context: MiniappSessionContext = {
    userId: session.userId,
    token: session.token,
    ...(mobile ? { mobile } : {}),
    header: {
      Authorization: `Bearer ${session.token}`,
    },
  };
  uni.setStorageSync(MINIAPP_SESSION_STORAGE_KEY, context);
  return context;
}

function isMobile(value: string) {
  return /^1\d{10}$/.test(value.trim());
}
