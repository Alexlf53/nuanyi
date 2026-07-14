import {
  CompanyAuthStatus,
  EnterpriseDataScope,
  EnterprisePermissionCode,
  EnterpriseRoleCode,
  type EnterpriseSession,
} from '@nuanyi/shared-kernel';

export const ENTERPRISE_SESSION_COMPANY_HEADER = 'x-enterprise-session-company-id';
export const ENTERPRISE_SESSION_ACCOUNT_HEADER = 'x-enterprise-session-account-id';
export const ENTERPRISE_SESSION_ROLE_HEADER = 'x-enterprise-session-role-code';
const ENTERPRISE_SESSION_COOKIE = 'nuanyi_enterprise_session';

export interface EnterpriseAuthSession {
  token: string;
  mustChangePassword: boolean;
  permissions: EnterprisePermissionCode[];
  roles: EnterpriseRoleCode[];
  companyId: string;
  accountId: string;
  roleCode?: EnterpriseRoleCode;
}

export function saveEnterpriseSession(session: EnterpriseAuthSession): void {
  if (typeof window === 'undefined') {
    throw new Error('企业登录会话只能在浏览器中保存');
  }

  document.cookie = `${ENTERPRISE_SESSION_COOKIE}=${encodeURIComponent(JSON.stringify(session))}; path=/; SameSite=Lax`;
}

export function getEnterpriseBearerHeaders(session: Pick<EnterpriseAuthSession, 'token'>): HeadersInit {
  return {
    Authorization: `Bearer ${session.token}`,
  };
}

export function getEnterpriseSession(serializedSession: string | undefined): EnterpriseSession {
  if (!serializedSession) {
    throw new Error('企业登录状态缺失，请先登录');
  }

  const session = parseEnterpriseAuthSession(serializedSession);
  return {
    account: {
      id: session.accountId,
      name: session.accountId,
      phone: '',
    },
    company: {
      id: session.companyId,
      name: session.companyId,
      shortName: session.companyId,
      authStatus: CompanyAuthStatus.Approved,
    },
    roles: session.roles,
    permissions: session.permissions,
    dataScope: EnterpriseDataScope.Company,
  };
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

  return parseEnterpriseAuthSession(decodeURIComponent(cookie.slice(ENTERPRISE_SESSION_COOKIE.length + 1)));
}

export function canManageEnterpriseRbac(session: EnterpriseSession): boolean {
  return session.permissions.includes(EnterprisePermissionCode.RbacManage);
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
    const roles = resolveEnterpriseRoles(parsed);

    return {
      token: parsed.token,
      mustChangePassword: parsed.mustChangePassword,
      permissions: parsed.permissions,
      roles,
      companyId: parsed.companyId,
      accountId: parsed.accountId,
      ...(parsed.roleCode ? { roleCode: resolveEnterpriseRole(parsed.roleCode) } : {}),
    };
  } catch {
    throw new Error('企业登录状态无效，请重新登录');
  }
}

function isEnterprisePermissionCodeList(value: unknown): value is EnterprisePermissionCode[] {
  return Array.isArray(value)
    && value.every((permission) => Object.values(EnterprisePermissionCode).includes(permission as EnterprisePermissionCode));
}

function resolveEnterpriseRole(roleCode: string): EnterpriseRoleCode {
  if (Object.values(EnterpriseRoleCode).includes(roleCode as EnterpriseRoleCode)) {
    return roleCode as EnterpriseRoleCode;
  }

  throw new Error('企业登录角色无效，请重新登录');
}

function resolveEnterpriseRoles(session: Partial<EnterpriseAuthSession>): EnterpriseRoleCode[] {
  if (isEnterpriseRoleCodeList(session.roles) && session.roles.length > 0) {
    return session.roles;
  }

  if (typeof session.roleCode === 'string') {
    return [resolveEnterpriseRole(session.roleCode)];
  }

  throw new Error('企业登录角色无效，请重新登录');
}

function isEnterpriseRoleCodeList(value: unknown): value is EnterpriseRoleCode[] {
  return Array.isArray(value)
    && value.every((role) => Object.values(EnterpriseRoleCode).includes(role as EnterpriseRoleCode));
}
