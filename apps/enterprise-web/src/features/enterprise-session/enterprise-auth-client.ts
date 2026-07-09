import type { EnterpriseSession } from '@nuanyi/shared-kernel';

import {
  enterpriseAuthEndpoints,
  type EnterpriseLoginInput,
  type EnterpriseLoginResult,
  getMockRoleFromPhone,
} from './enterprise-session';
import { getEnterpriseSession, loginEnterpriseAccount } from './enterprise-session';

export const enterpriseAuthPendingMessage = '登录能力待 API 接入，当前仅支持开发演示账号。';

export const enterpriseAuthActionEndpoints = {
  passwordLogin: enterpriseAuthEndpoints.login,
  smsLogin: enterpriseAuthEndpoints.loginBySms,
  sendSmsCode: '/api/v1/enterprise/auth/send-sms-code',
  resetPassword: '/api/v1/enterprise/auth/reset-password',
} as const;

export async function loginEnterpriseAccountFromClient(
  input: EnterpriseLoginInput,
): Promise<EnterpriseLoginResult> {
  return loginEnterpriseAccount(input);
}

export async function getEnterpriseSessionFromClient(role: ReturnType<typeof getMockRoleFromPhone>): Promise<EnterpriseSession> {
  return getEnterpriseSession(role);
}

export function getEnterpriseAuthFallbackHint() {
  return enterpriseAuthPendingMessage;
}

export { getMockRoleFromPhone };
