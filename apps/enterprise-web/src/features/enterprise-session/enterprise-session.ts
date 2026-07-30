import {
  CompanyAuthStatus,
  type CompanyOnboardingProfileDto,
  EnterpriseDataScope,
  EnterprisePermissionCode,
  EnterpriseRoleCode,
  type EnterpriseSession,
} from '@nuanyi/shared-kernel';

const ENTERPRISE_SESSION_COOKIE = 'nuanyi_enterprise_session';

export interface EnterpriseAuthSession {
  token: string;
  surface: 'enterprise';
  mustChangePassword: boolean;
  permissions: EnterprisePermissionCode[];
  roles: EnterpriseRoleCode[];
  companyId: string;
  accountId: string;
}

export function saveEnterpriseSession(session: EnterpriseAuthSession): void {
  if (typeof window === 'undefined') {
    throw new Error('企业登录会话只能在浏览器中保存');
  }

  document.cookie = `${ENTERPRISE_SESSION_COOKIE}=${encodeURIComponent(JSON.stringify(session))}; path=/; SameSite=Lax`;
}

export function clearEnterpriseSession(): void {
  if (typeof document === 'undefined') {
    return;
  }

  document.cookie = `${ENTERPRISE_SESSION_COOKIE}=; path=/; Max-Age=0; SameSite=Lax`;
}

export function getEnterpriseBearerHeaders(session: Pick<EnterpriseAuthSession, 'token'>): HeadersInit {
  return {
    Authorization: `Bearer ${session.token}`,
  };
}

export function getEnterpriseSession(
  serializedSession: string | undefined,
  profile: Pick<CompanyOnboardingProfileDto, 'authStatus' | 'companyName' | 'companyShortName' | 'recruitmentContactName' | 'recruitmentContactMobile'> | null,
): EnterpriseSession {
  return toEnterpriseSession(getEnterpriseAuthSession(serializedSession), profile);
}

export function getEnterpriseAuthSessionFromBrowser(): EnterpriseAuthSession {
  if (typeof document === 'undefined') {
    throw new Error('企业登录状态缺失，请先登录');
  }

  const cookie = document.cookie
    .split('; ')
    .find((item) => item.startsWith(`${ENTERPRISE_SESSION_COOKIE}=`));

  if (!cookie) {
    throw new Error('企业登录状态缺失，请先登录');
  }

  return getEnterpriseAuthSession(decodeURIComponent(cookie.slice(ENTERPRISE_SESSION_COOKIE.length + 1)));
}

export function canManageEnterpriseRbac(session: EnterpriseSession): boolean {
  return session.permissions.includes(EnterprisePermissionCode.RbacManage);
}

export function getEnterpriseAuthSession(serializedSession: string | undefined): EnterpriseAuthSession {
  if (!serializedSession) {
    throw new Error('企业登录状态缺失，请先登录');
  }

  return parseEnterpriseAuthSession(serializedSession);
}

export function toEnterpriseSession(
  session: EnterpriseAuthSession,
  profile: Pick<CompanyOnboardingProfileDto, 'authStatus' | 'companyName' | 'companyShortName' | 'recruitmentContactName' | 'recruitmentContactMobile'> | null,
): EnterpriseSession {
  return {
    account: {
      id: session.accountId,
      name: profile?.recruitmentContactName ?? '',
      phone: profile?.recruitmentContactMobile ?? '',
    },
    company: {
      id: session.companyId,
      name: profile?.companyName ?? '',
      shortName: profile?.companyShortName ?? '',
      authStatus: profile?.authStatus ?? CompanyAuthStatus.Submitted,
    },
    roles: session.roles,
    permissions: session.permissions,
    dataScope: EnterpriseDataScope.Company,
  };
}

function parseEnterpriseAuthSession(value: string): EnterpriseAuthSession {
  try {
    return JSON.parse(value) as EnterpriseAuthSession;
  } catch {
    throw new Error('企业登录状态无效，请重新登录');
  }
}
