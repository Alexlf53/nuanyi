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
  mustChangePassword: boolean;
  permissions: EnterprisePermissionCode[];
  roles: EnterpriseRoleCode[];
  companyId: string;
  accountId: string;
  registeredCompanyName: string;
  certifiedCompanyName?: string;
  accountName: string;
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
  companyAuthStatus: CompanyAuthStatus,
): EnterpriseSession {
  return toEnterpriseSession(getEnterpriseAuthSession(serializedSession), companyAuthStatus);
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
  companyAuthStatus: CompanyAuthStatus,
): EnterpriseSession {
  return {
    account: {
      id: session.accountId,
      name: resolveEnterpriseAccountName(session),
      phone: '',
    },
    company: {
      id: session.companyId,
      name: resolveEnterpriseCompanyName(session, companyAuthStatus),
      shortName: resolveEnterpriseCompanyName(session, companyAuthStatus),
      authStatus: companyAuthStatus,
    },
    roles: session.roles,
    permissions: session.permissions,
    dataScope: EnterpriseDataScope.Company,
  };
}

function parseEnterpriseAuthSession(value: string): EnterpriseAuthSession {
  try {
    const parsed = JSON.parse(value) as Partial<EnterpriseAuthSession>;
    if (
      typeof parsed.token !== 'string'
      || typeof parsed.mustChangePassword !== 'boolean'
      || !isEnterprisePermissionCodeList(parsed.permissions)
      || typeof parsed.companyId !== 'string'
      || typeof parsed.accountId !== 'string'
    ) {
      throw new Error('invalid session');
    }
    return {
      token: parsed.token,
      mustChangePassword: parsed.mustChangePassword,
      permissions: parsed.permissions,
      roles: resolveEnterpriseRoles(parsed.roles),
      companyId: parsed.companyId,
      accountId: parsed.accountId,
      registeredCompanyName: requireSessionName(parsed.registeredCompanyName),
      certifiedCompanyName: normalizeOptionalSessionName(parsed.certifiedCompanyName),
      accountName: requireSessionName(parsed.accountName),
    };
  } catch {
    throw new Error('企业登录状态无效，请重新登录');
  }
}

function normalizeOptionalSessionName(value: unknown): string | undefined {
  if (typeof value !== 'string') {
    return undefined;
  }

  const normalized = value.trim();
  return normalized ? normalized : undefined;
}

function requireSessionName(value: unknown): string {
  const name = normalizeOptionalSessionName(value);
  if (!name) {
    throw new Error('invalid session identity');
  }
  return name;
}

function resolveEnterpriseAccountName(session: EnterpriseAuthSession): string {
  return session.accountName;
}

function resolveEnterpriseCompanyName(
  session: EnterpriseAuthSession,
  companyAuthStatus: CompanyAuthStatus,
): string {
  return companyAuthStatus === CompanyAuthStatus.Approved
    ? session.certifiedCompanyName ?? session.registeredCompanyName
    : session.registeredCompanyName;
}

function isEnterprisePermissionCodeList(value: unknown): value is EnterprisePermissionCode[] {
  return Array.isArray(value)
    && value.every((permission) => Object.values(EnterprisePermissionCode).includes(permission as EnterprisePermissionCode));
}

function resolveEnterpriseRoles(roles: unknown): EnterpriseRoleCode[] {
  if (isEnterpriseRoleCodeList(roles) && roles.length > 0) {
    return roles;
  }

  throw new Error('企业登录角色无效，请重新登录');
}

function isEnterpriseRoleCodeList(value: unknown): value is EnterpriseRoleCode[] {
  return Array.isArray(value)
    && value.every((role) => Object.values(EnterpriseRoleCode).includes(role as EnterpriseRoleCode));
}
