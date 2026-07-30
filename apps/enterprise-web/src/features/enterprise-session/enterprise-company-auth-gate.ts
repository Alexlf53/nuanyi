import {
  CompanyAuthStatus,
  type CompanyOnboardingProfileDto,
  EnterprisePermissionCode,
  type EnterpriseSession,
} from '@nuanyi/shared-kernel';
import { cache } from 'react';

import { EnterpriseApiError } from './enterprise-api-error';
import { requestEnterpriseApiData } from './enterprise-api-transport';
import {
  getEnterpriseAuthSession,
  toEnterpriseSession,
  type EnterpriseAuthSession,
  type EnterpriseSessionIdentity,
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
  const account = authSession.permissions.includes(EnterprisePermissionCode.RbacManage)
    ? await getEnterpriseCurrentAccount(authSession)
    : null;

  return {
    status,
    session: toEnterpriseSession(
      authSession,
      profile ? toEnterpriseSessionIdentity(profile, account) : null,
    ),
  };
});

async function getEnterpriseCompanyProfile(
  session: EnterpriseAuthSession,
): Promise<EnterpriseCompanyProfileDto | null> {
  return requestEnterpriseApiData<EnterpriseCompanyProfileDto | null>(
    '/enterprise/company/profile',
    {
      method: 'GET',
      cache: 'no-store',
      baseUrl: getEnterpriseServerApiBaseUrl(),
      fallbackMessage: '公司认证状态暂不可用，请稍后重试。',
      sessionContext: { token: session.token },
    },
  );
}

interface EnterpriseCompanyProfileDto {
  authStatus: CompanyAuthStatus;
  company: Pick<CompanyOnboardingProfileDto, 'companyName' | 'companyShortName'>;
}

interface EnterpriseAccountListDto {
  items: EnterpriseAccountDto[];
}

interface EnterpriseAccountDto {
  accountId: string;
  name: string;
  phone: string;
}

async function getEnterpriseCurrentAccount(session: EnterpriseAuthSession): Promise<EnterpriseAccountDto> {
  const accounts = await requestEnterpriseApiData<EnterpriseAccountListDto>(
    '/enterprise/accounts?page=1&pageSize=100',
    {
      method: 'GET',
      cache: 'no-store',
      baseUrl: getEnterpriseServerApiBaseUrl(),
      fallbackMessage: '当前账号资料暂不可用，请稍后重试。',
      sessionContext: { token: session.token },
    },
  );
  const account = accounts.items.find((item) => item.accountId === session.accountId);
  if (!account) {
    throw new EnterpriseApiError('unavailable', '当前账号资料暂不可用，请稍后重试。');
  }
  return account;
}

export function toEnterpriseSessionIdentity(
  profile: EnterpriseCompanyProfileDto,
  account: EnterpriseAccountDto | null,
): EnterpriseSessionIdentity {
  return {
    companyName: profile.company.companyName,
    companyShortName: profile.company.companyShortName,
    companyAuthStatus: profile.authStatus,
    accountName: account?.name ?? '',
    accountPhone: account?.phone ?? '',
  };
}

function getEnterpriseServerApiBaseUrl(): string {
  return process.env.ENTERPRISE_API_PROXY_ORIGIN
    ?? process.env.NEXT_PUBLIC_API_BASE_URL
    ?? process.env.NEXT_PUBLIC_NUANYI_API_BASE_URL
    ?? 'http://127.0.0.1:3001';
}
