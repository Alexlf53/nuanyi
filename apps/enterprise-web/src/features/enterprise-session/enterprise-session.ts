import {
  CompanyAuthStatus,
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

export interface EnterpriseSessionIdentity {
  companyName: string;
  companyShortName: string | null;
  companyAuthStatus: CompanyAuthStatus;
  accountName: string;
  accountPhone: string;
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
  identity: EnterpriseSessionIdentity | null,
): EnterpriseSession {
  return toEnterpriseSession(getEnterpriseAuthSession(serializedSession), identity);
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
  identity: EnterpriseSessionIdentity | null,
): EnterpriseSession {
  return {
    account: {
      id: session.accountId,
      name: identity?.accountName ?? '',
      phone: identity?.accountPhone ?? '',
    },
    company: {
      id: session.companyId,
      name: identity?.companyName ?? '',
      shortName: identity?.companyShortName ?? '',
      authStatus: identity?.companyAuthStatus ?? CompanyAuthStatus.Submitted,
    },
    roles: session.roles,
    permissions: session.permissions,
    dataScope: EnterpriseDataScope.Company,
  };
}

function parseEnterpriseAuthSession(value: string): EnterpriseAuthSession {
  try {
    const session = JSON.parse(decodeURIComponent(value)) as unknown;
    if (!isEnterpriseAuthSession(session)) {
      throw new Error('invalid session');
    }
    return session;
  } catch {
    throw new Error('企业登录状态无效，请重新登录');
  }
}

function isEnterpriseAuthSession(value: unknown): value is EnterpriseAuthSession {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const session = value as Record<string, unknown>;
  return typeof session.token === 'string'
    && session.surface === 'enterprise'
    && typeof session.mustChangePassword === 'boolean'
    && typeof session.companyId === 'string'
    && typeof session.accountId === 'string'
    && isEnterprisePermissionCodeList(session.permissions)
    && isEnterpriseRoleCodeList(session.roles);
}

function isEnterprisePermissionCodeList(value: unknown): value is EnterprisePermissionCode[] {
  return Array.isArray(value)
    && value.every((permission) => Object.values(EnterprisePermissionCode).includes(permission as EnterprisePermissionCode));
}

function isEnterpriseRoleCodeList(value: unknown): value is EnterpriseRoleCode[] {
  return Array.isArray(value)
    && value.length > 0
    && value.every((role) => Object.values(EnterpriseRoleCode).includes(role as EnterpriseRoleCode));
}
