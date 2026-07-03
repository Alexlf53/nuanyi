import {
  EnterpriseDataScope,
  EnterprisePermissionCode,
  EnterpriseRoleCode,
  CompanyAuthStatus,
  type EnterpriseSession,
  enterpriseAdminPermissions,
  enterpriseHrPermissions,
} from '@nuanyi/shared-kernel';

export interface EnterpriseLoginInput {
  phone: string;
  password: string;
}

export interface EnterpriseLoginResult {
  token: string;
  session: EnterpriseSession;
}

// Development sessions only exercise HR/admin boundaries; real identity and permissions come from backend sessions.
const adminSession: EnterpriseSession = {
  account: {
    id: 'account-admin',
    name: '企业管理员',
    phone: '13800000000',
  },
  company: {
    id: 'company-1',
    name: '暖益科技有限公司',
    shortName: '暖益科技',
    authStatus: CompanyAuthStatus.Approved,
  },
  roles: [EnterpriseRoleCode.Admin],
  permissions: [...enterpriseAdminPermissions],
  dataScope: EnterpriseDataScope.Company,
};

export const enterpriseAdminMockSession = adminSession;

const hrSession: EnterpriseSession = {
  account: {
    id: 'account-hr',
    name: '企业 HR',
    phone: '13900000000',
  },
  company: {
    id: 'company-1',
    name: '暖益科技有限公司',
    shortName: '暖益科技',
    authStatus: CompanyAuthStatus.Approved,
  },
  roles: [EnterpriseRoleCode.Hr],
  permissions: [...enterpriseHrPermissions],
  dataScope: EnterpriseDataScope.Self,
};

export const enterpriseAuthEndpoints = {
  login: '/api/v1/enterprise/auth/login',
  session: '/api/v1/enterprise/auth/session',
  logout: '/api/v1/enterprise/auth/logout',
} as const;

export async function loginEnterpriseAccount(
  input: EnterpriseLoginInput,
): Promise<EnterpriseLoginResult> {
  await waitForMockLatency();

  const normalizedPhone = input.phone.trim();

  if (!normalizedPhone || !input.password) {
    throw new Error('请输入手机号和密码');
  }

  if (normalizedPhone === hrSession.account.phone) {
    return {
      token: 'mock-enterprise-hr-token',
      session: hrSession,
    };
  }

  if (normalizedPhone === adminSession.account.phone) {
    return {
      token: 'mock-enterprise-admin-token',
      session: adminSession,
    };
  }

  throw new Error('账号或密码不正确');
}

export type EnterpriseMockRole = 'admin' | 'hr';

export function getMockRoleFromPhone(phone: string): EnterpriseMockRole {
  // Phone numbers only select the explicit development cookie and must not become real account identity logic.
  return phone.trim() === hrSession.account.phone ? 'hr' : 'admin';
}

export async function getEnterpriseSession(role: EnterpriseMockRole): Promise<EnterpriseSession> {
  await waitForMockLatency();
  return role === 'hr' ? hrSession : adminSession;
}

export async function logoutEnterpriseAccount(): Promise<void> {
  await waitForMockLatency();
}

export function canManageEnterpriseRbac(session: EnterpriseSession): boolean {
  // RBAC capability stays derived from shared-kernel permissions, not role-name checks in enterprise pages.
  return session.permissions.includes(EnterprisePermissionCode.RbacManage);
}

function waitForMockLatency(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, 120);
  });
}
