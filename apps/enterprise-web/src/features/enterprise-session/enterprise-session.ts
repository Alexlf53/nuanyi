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

// 前端开发期只用两组 mock 会话验证 HR/管理员边界；真实身份和权限以后端 session 为准。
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
  // 手机号只负责写入显式 mock cookie，不能作为真实账号识别规则复用。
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
  // RBAC 能力来自 shared-kernel 权限码，避免企业端用角色名称临时判断。
  return session.permissions.includes(EnterprisePermissionCode.RbacManage);
}

function waitForMockLatency(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, 120);
  });
}
