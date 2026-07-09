export const enterpriseRbacPendingMessage = '待 API 接入';

const rbacApiBaseUrl = normalizeClientApiBaseUrl(
  process.env.NEXT_PUBLIC_API_BASE_URL ?? process.env.NEXT_PUBLIC_NUANYI_API_BASE_URL,
);

export const enterpriseRbacEndpoints = {
  accounts: '/api/v1/enterprise/accounts',
  roles: '/api/v1/enterprise/roles',
  assignRole: '/api/v1/enterprise/accounts/:accountId/role',
  enableAccount: '/api/v1/enterprise/accounts/:accountId/enable',
  disableAccount: '/api/v1/enterprise/accounts/:accountId/disable',
  resetPassword: '/api/v1/enterprise/accounts/:accountId/reset-password',
} as const;

export function getEnterpriseRbacPendingMessage() {
  return enterpriseRbacPendingMessage;
}

export interface EnterpriseAccountDto {
  accountId: string;
  name: string;
  phone: string;
  roleName: string;
  scopeLabel: string;
  statusLabel: string;
  lastActiveAtLabel: string;
}

export interface EnterpriseRoleDto {
  roleId: string;
  roleName: string;
  memberCount: number;
  menuScopeLabel: string;
  dataScopeLabel: string;
  statusLabel: string;
  updatedAtLabel: string;
}

interface ApiEnvelope<T> {
  success: boolean;
  data?: T;
  error?: {
    message?: string;
  };
}

export async function listEnterpriseAccountsFromApi() {
  const data = await requestEnterpriseRbacApi<{ items?: EnterpriseAccountDto[] }>('/enterprise/accounts');
  return data.items ?? [];
}

export async function listEnterpriseRolesFromApi() {
  const data = await requestEnterpriseRbacApi<{ items?: EnterpriseRoleDto[] }>('/enterprise/roles');
  return data.items ?? [];
}

async function requestEnterpriseRbacApi<T>(path: string): Promise<T> {
  const response = await fetch(resolveEnterpriseRbacApiUrl(path), { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`RBAC 接口请求失败：${response.status}`);
  }

  const payload = (await response.json()) as ApiEnvelope<T>;
  if (!payload.success || payload.data === undefined) {
    throw new Error(payload.error?.message ?? 'RBAC 接口返回失败');
  }

  return payload.data;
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

function resolveEnterpriseRbacApiUrl(path: string): string {
  const apiPath = path.startsWith('/') ? path : `/${path}`;
  return rbacApiBaseUrl ? `${rbacApiBaseUrl}${apiPath}` : `/api/v1${apiPath}`;
}
