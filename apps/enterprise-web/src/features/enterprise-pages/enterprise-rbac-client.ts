import {
  EnterprisePermissionCode,
  EnterpriseRoleCode,
  PermissionType,
} from '@nuanyi/shared-kernel';

import {
  getEnterpriseBearerHeaders,
  getEnterpriseAuthSessionFromBrowser,
} from '../enterprise-session/enterprise-session';
import {
  createEnterpriseApiError,
  resolveEnterpriseApiError,
  toEnterpriseApiErrorMessage,
} from '../enterprise-session/enterprise-api-error';

export const enterpriseRbacEndpoints = {
  accounts: '/api/v1/enterprise/accounts',
  roles: '/api/v1/enterprise/roles',
  assignRole: '/api/v1/enterprise/accounts/:accountId/role',
  enableAccount: '/api/v1/enterprise/accounts/:accountId/enable',
  disableAccount: '/api/v1/enterprise/accounts/:accountId/disable',
  resetPassword: '/api/v1/enterprise/accounts/:accountId/reset-password',
} as const;

export interface EnterpriseRoleRecord {
  roleId: string;
  roleCode: EnterpriseRoleCode | string;
  roleName: string;
  status: 'enabled' | 'disabled';
  permissions: EnterprisePermissionCode[];
  updatedAt?: string;
  memberCount?: number;
  menuScopeLabel?: string;
  dataScopeLabel?: string;
}

export interface EnterpriseAccountRecord {
  accountId: string;
  name: string;
  phone: string;
  roles: EnterpriseAccountRoleRecord[];
  status: 'enabled' | 'disabled' | 'pending';
  lastActiveAt?: string;
}

export interface EnterpriseAccountRoleRecord {
  roleId: string;
  roleCode: EnterpriseRoleCode | string;
  roleName: string;
  status: 'enabled' | 'disabled';
}

interface EnterpriseRbacResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code?: string;
    message?: string;
  };
}

interface EnterpriseRoleListPayload {
  items?: EnterpriseRoleApiDto[];
  roles?: EnterpriseRoleApiDto[];
}

interface EnterpriseRoleApiDto {
  roleId: string;
  roleCode?: EnterpriseRoleCode | string;
  roleName: string;
  memberCount: number;
  menuScopeLabel?: string;
  dataScopeLabel?: string;
  statusLabel: string;
  roleStatus?: 'enabled' | 'disabled';
  permissionCodes: EnterprisePermissionCode[];
  updatedAtLabel: string;
}

interface EnterpriseAccountApiDto {
  accountId: string;
  name: string;
  phone: string;
  roles: EnterpriseAccountRoleApiDto[];
  statusLabel: string;
  lastActiveAtLabel: string;
}

interface EnterpriseAccountRoleApiDto {
  roleId: string;
  roleCode?: EnterpriseRoleCode | string;
  roleName: string;
  statusLabel?: string;
  roleStatus?: 'enabled' | 'disabled';
}

const enterprisePermissionMeta: Record<EnterprisePermissionCode, { label: string; type: PermissionType }> = {
  [EnterprisePermissionCode.DashboardView]: { label: '工作台查看', type: PermissionType.Menu },
  [EnterprisePermissionCode.CompanyView]: { label: '企业资料查看', type: PermissionType.Menu },
  [EnterprisePermissionCode.CompanyEdit]: { label: '企业资料编辑', type: PermissionType.Button },
  [EnterprisePermissionCode.JobView]: { label: '职位查看', type: PermissionType.Menu },
  [EnterprisePermissionCode.JobCreate]: { label: '职位创建', type: PermissionType.Button },
  [EnterprisePermissionCode.JobEdit]: { label: '职位编辑', type: PermissionType.Button },
  [EnterprisePermissionCode.JobPublish]: { label: '职位发布', type: PermissionType.Button },
  [EnterprisePermissionCode.JobOffline]: { label: '职位下架', type: PermissionType.Button },
  [EnterprisePermissionCode.ApplicationView]: { label: '简历查看', type: PermissionType.Menu },
  [EnterprisePermissionCode.ApplicationUpdateStatus]: { label: '简历状态处理', type: PermissionType.Button },
  [EnterprisePermissionCode.InterviewView]: { label: '面试查看', type: PermissionType.Menu },
  [EnterprisePermissionCode.InterviewCreate]: { label: '面试邀约', type: PermissionType.Button },
  [EnterprisePermissionCode.InterviewUpdate]: { label: '面试结果处理', type: PermissionType.Button },
  [EnterprisePermissionCode.RbacManage]: { label: '账号与角色管理', type: PermissionType.Button },
};

const apiBaseUrl = normalizeClientApiBaseUrl(
  process.env.NEXT_PUBLIC_API_BASE_URL ?? process.env.NEXT_PUBLIC_NUANYI_API_BASE_URL,
);

export function getEnterprisePermissionOptions() {
  return Object.entries(enterprisePermissionMeta).map(([value, meta]) => ({
    value,
    label: meta.label,
    type: meta.type,
  }));
}

export function getEnterpriseRbacSession() {
  return getEnterpriseAuthSessionFromBrowser();
}

export function getEnterpriseRoleSaveErrorMessage(error?: unknown) {
  return toEnterpriseApiErrorMessage(error, '角色保存失败，请稍后重试');
}

export function getEnterpriseAccountLoadErrorMessage(error?: unknown) {
  return toEnterpriseApiErrorMessage(error, '账号列表暂时不可用，请稍后刷新重试');
}

export async function getEnterpriseRoles(session: EnterpriseRbacSession) {
  const payload = await requestEnterpriseRbac<EnterpriseRoleListPayload | EnterpriseRoleApiDto[]>(enterpriseRbacEndpoints.roles, {
    session,
  });
  if (Array.isArray(payload)) {
    return payload.map(toEnterpriseRoleRecord);
  }
  return (payload.items ?? payload.roles ?? []).map(toEnterpriseRoleRecord);
}

export async function saveEnterpriseRole(
  role: Pick<EnterpriseRoleRecord, 'roleId' | 'roleCode' | 'roleName' | 'permissions' | 'status'>,
  session: EnterpriseRbacSession,
) {
  const payload = await requestEnterpriseRbac<EnterpriseRoleApiDto>(`${enterpriseRbacEndpoints.roles}/${encodeURIComponent(role.roleId)}`, {
    method: 'PUT',
    body: JSON.stringify({ permissionCodes: role.permissions }),
    session,
  });
  return toEnterpriseRoleRecord(payload);
}

export async function getEnterpriseAccounts(session: EnterpriseRbacSession) {
  const payload = await requestEnterpriseRbac<{ items?: EnterpriseAccountApiDto[] } | EnterpriseAccountApiDto[]>(enterpriseRbacEndpoints.accounts, {
    session,
  });
  return (Array.isArray(payload) ? payload : payload.items ?? []).map(toEnterpriseAccountRecord);
}

export async function createEnterpriseAccount(
  input: { name: string; phone: string; roleCode: EnterpriseRoleCode },
  session: EnterpriseRbacSession,
) {
  const payload = await requestEnterpriseRbac<{ id: string }>(enterpriseRbacEndpoints.accounts, {
    method: 'POST',
    body: JSON.stringify(input),
    session,
  });
  return payload;
}

function toEnterpriseRoleRecord(role: EnterpriseRoleApiDto): EnterpriseRoleRecord {
  return {
    roleId: role.roleId,
    roleCode: role.roleCode ?? role.roleId,
    roleName: role.roleName,
    status: role.roleStatus ?? toStatusValue(role.statusLabel),
    permissions: role.permissionCodes,
    updatedAt: role.updatedAtLabel,
    memberCount: role.memberCount,
    menuScopeLabel: role.menuScopeLabel,
    dataScopeLabel: role.dataScopeLabel,
  };
}

function toEnterpriseAccountRecord(account: EnterpriseAccountApiDto): EnterpriseAccountRecord {
  return {
    accountId: account.accountId,
    name: account.name,
    phone: account.phone,
    roles: toEnterpriseAccountRoles(account),
    status: toAccountStatusValue(account.statusLabel),
    lastActiveAt: account.lastActiveAtLabel,
  };
}

function toEnterpriseAccountRoles(account: EnterpriseAccountApiDto): EnterpriseAccountRoleRecord[] {
  return account.roles.map((role) => ({
    roleId: role.roleId,
    roleCode: role.roleCode ?? role.roleId,
    roleName: role.roleName,
    status: role.roleStatus ?? toStatusValue(role.statusLabel ?? '启用'),
  }));
}

function toStatusValue(statusLabel: string): 'enabled' | 'disabled' {
  return statusLabel === '停用' ? 'disabled' : 'enabled';
}

function toAccountStatusValue(statusLabel: string): EnterpriseAccountRecord['status'] {
  if (statusLabel === '停用') {
    return 'disabled';
  }
  if (statusLabel === '待激活') {
    return 'pending';
  }
  return 'enabled';
}

async function requestEnterpriseRbac<T>(
  path: string,
  input: {
    method?: string;
    body?: string;
    session: EnterpriseRbacSession;
  },
): Promise<T> {
  const response = await fetch(resolveApiUrl(path), {
    method: input.method ?? 'GET',
    headers: {
      'content-type': 'application/json',
      ...getEnterpriseBearerHeaders(input.session),
    },
    body: input.body,
    cache: 'no-store',
  });

  if (!response.ok) {
    throw await resolveEnterpriseApiError(response, '角色与账号服务暂时不可用，请稍后重试。');
  }

  const payload = await response.json() as EnterpriseRbacResponse<T>;
  if (!payload.success || payload.data === undefined) {
    throw createEnterpriseApiError({
      code: payload.error?.code,
      fallbackMessage: '角色与账号服务暂时不可用，请稍后重试。',
    });
  }

  return payload.data;
}

interface EnterpriseRbacSession {
  token: string;
  permissions: EnterprisePermissionCode[];
  roles: EnterpriseRoleCode[];
  companyId: string;
  accountId: string;
}

function normalizeClientApiBaseUrl(value: string | undefined): string {
  if (!value) {
    return '';
  }

  const baseUrl = value.replace(/\/$/, '');
  if (baseUrl.endsWith('/api/v1')) {
    return baseUrl;
  }

  return baseUrl.endsWith('/api') ? `${baseUrl}/v1` : `${baseUrl}/api/v1`;
}

function resolveApiUrl(path: string): string {
  const apiPath = path.startsWith('/') ? path : `/${path}`;
  return apiBaseUrl ? `${apiBaseUrl}${apiPath}` : apiPath;
}
