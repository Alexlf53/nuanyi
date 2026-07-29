import {
  CompanyAuthStatus,
  type CompanyOnboardingProfileDto,
  type EnterpriseSession,
} from '@nuanyi/shared-kernel';
import { cache } from 'react';

import { EnterpriseApiError } from './enterprise-api-error';
import { requestEnterpriseApiData } from './enterprise-api-transport';
import {
  getEnterpriseAuthSession,
  toEnterpriseSession,
  type EnterpriseAuthSession,
} from './enterprise-session';

export const enterpriseCompanyAuthenticationRoute = '/company/profile';

export type EnterpriseCompanyAuthGateStatus = CompanyAuthStatus | 'unsubmitted';

export interface EnterpriseCompanyAuthGate {
  session: EnterpriseSession;
  status: EnterpriseCompanyAuthGateStatus;
}

export function resolveEnterpriseCompanyAuthGateStatus(
  profile: Pick<CompanyOnboardingProfileDto, 'authStatus'> | null,
): EnterpriseCompanyAuthGateStatus {
  return profile ? profile.authStatus : 'unsubmitted';
}

export function canAccessEnterpriseSystem(status: EnterpriseCompanyAuthGateStatus): boolean {
  return status === CompanyAuthStatus.Approved;
}

export function shouldRenderEnterpriseShellForCompanyProfile(
  status: EnterpriseCompanyAuthGateStatus,
): boolean {
  return canAccessEnterpriseSystem(status);
}

export function getEnterpriseCompanyAuthGateFailureRoute(error: unknown): '/login' | '/no-permission' | undefined {
  if (!(error instanceof EnterpriseApiError) || error.kind === 'login') {
    return '/login';
  }

  return error.kind === 'permission' ? '/no-permission' : undefined;
}

export const getEnterpriseCompanyAuthGate = cache(async function getEnterpriseCompanyAuthGate(
  serializedSession: string | undefined,
): Promise<EnterpriseCompanyAuthGate> {
  const authSession = getEnterpriseAuthSession(serializedSession);
  const profile = await getEnterpriseCompanyProfile(authSession);
  const status = resolveEnterpriseCompanyAuthGateStatus(profile);

  return {
    status,
    session: toEnterpriseSession(
      authSession,
      profile?.authStatus ?? CompanyAuthStatus.Submitted,
    ),
  };
});

async function getEnterpriseCompanyProfile(
  session: EnterpriseAuthSession,
): Promise<Pick<CompanyOnboardingProfileDto, 'authStatus'> | null> {
  const profile = await requestEnterpriseApiData<{ authStatus: unknown } | null>(
    '/enterprise/company/profile',
    {
      method: 'GET',
      cache: 'no-store',
      baseUrl: getEnterpriseServerApiBaseUrl(),
      fallbackMessage: '公司认证状态暂不可用，请稍后重试。',
      sessionContext: { token: session.token },
    },
  );

  if (profile === null) {
    return null;
  }

  if (!isCompanyAuthStatus(profile.authStatus)) {
    throw new EnterpriseApiError('unavailable', '公司认证状态暂不可用，请稍后重试。');
  }

  return { authStatus: profile.authStatus };
}

function getEnterpriseServerApiBaseUrl(): string {
  return process.env.ENTERPRISE_API_PROXY_ORIGIN
    ?? process.env.NEXT_PUBLIC_API_BASE_URL
    ?? process.env.NEXT_PUBLIC_NUANYI_API_BASE_URL
    ?? 'http://127.0.0.1:3001';
}

function isCompanyAuthStatus(value: unknown): value is CompanyAuthStatus {
  return typeof value === 'string' && Object.values(CompanyAuthStatus).includes(value as CompanyAuthStatus);
}
